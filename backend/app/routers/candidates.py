from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session

from app.database import get_db
from app import models, schemas
from app.services import resume_parser, matching, interview_ai

router = APIRouter(prefix="/api/candidates", tags=["candidates"])

VALID_STAGES = [s.value for s in models.Stage]


@router.get("", response_model=list[schemas.CandidateOut])
def list_candidates(job_id: str | None = None, stage: str | None = None, db: Session = Depends(get_db)):
    q = db.query(models.Candidate)
    if job_id:
        q = q.filter(models.Candidate.job_id == job_id)
    if stage:
        q = q.filter(models.Candidate.stage == stage)
    return q.order_by(models.Candidate.overall_match_score.desc()).all()


@router.post("", response_model=schemas.CandidateOut)
async def upload_candidate(
    job_id: str = Form(...),
    source: str = Form("Direct Upload"),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")

    if not file.filename.lower().endswith((".pdf", ".docx", ".txt")):
        raise HTTPException(400, "Unsupported file type. Please upload PDF, DOCX, or TXT.")

    file_bytes = await file.read()
    if len(file_bytes) > 8 * 1024 * 1024:
        raise HTTPException(400, "File too large (max 8MB).")

    try:
        parsed = resume_parser.parse_resume(file_bytes, file.filename)
    except ValueError as e:
        raise HTTPException(400, str(e))

    scores = matching.score_candidate(
        resume_text=parsed["raw_text"],
        candidate_skills=parsed["skills"],
        candidate_years=parsed["experience_years"],
        job_description=job.description or job.title,
        must_have_skills=job.must_have_skills or [],
        nice_to_have_skills=job.nice_to_have_skills or [],
        min_experience_years=job.min_experience_years or 0,
    )

    candidate = models.Candidate(
        job_id=job.id,
        name=parsed["name"],
        email=parsed["email"],
        phone=parsed["phone"],
        resume_filename=file.filename,
        resume_text=parsed["raw_text"],
        parsed_skills=parsed["skills"],
        parsed_education=parsed["education"],
        parsed_experience_years=parsed["experience_years"],
        source=source,
        stage=models.Stage.applied,
        **scores,
    )
    db.add(candidate)
    db.flush()

    db.add(models.Activity(
        candidate_id=candidate.id,
        actor="System",
        action="Resume parsed & scored",
        note=f"Match score {scores['overall_match_score']}% via AI screening pipeline.",
    ))
    db.commit()
    db.refresh(candidate)
    return candidate


@router.get("/{candidate_id}", response_model=schemas.CandidateDetailOut)
def get_candidate(candidate_id: str, db: Session = Depends(get_db)):
    c = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not c:
        raise HTTPException(404, "Candidate not found")
    return c


@router.patch("/{candidate_id}/stage", response_model=schemas.CandidateOut)
def update_stage(candidate_id: str, payload: schemas.StageUpdate, db: Session = Depends(get_db)):
    c = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not c:
        raise HTTPException(404, "Candidate not found")
    if payload.stage not in VALID_STAGES:
        raise HTTPException(400, f"Invalid stage. Must be one of {VALID_STAGES}")

    old_stage = c.stage
    c.stage = payload.stage
    db.add(models.Activity(
        candidate_id=c.id,
        actor="Recruiter",
        action=f"Moved from {old_stage.value if hasattr(old_stage,'value') else old_stage} to {payload.stage}",
        note=payload.note or "",
    ))
    db.commit()
    db.refresh(c)
    return c


@router.delete("/{candidate_id}")
def delete_candidate(candidate_id: str, db: Session = Depends(get_db)):
    c = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not c:
        raise HTTPException(404, "Candidate not found")
    db.delete(c)
    db.commit()
    return {"ok": True}


@router.get("/{candidate_id}/activities", response_model=list[schemas.ActivityOut])
def get_activities(candidate_id: str, db: Session = Depends(get_db)):
    c = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not c:
        raise HTTPException(404, "Candidate not found")
    return c.activities


@router.post("/{candidate_id}/interview-questions", response_model=list[schemas.InterviewQuestionOut])
def generate_questions(candidate_id: str, db: Session = Depends(get_db)):
    c = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not c:
        raise HTTPException(404, "Candidate not found")
    job = db.query(models.Job).filter(models.Job.id == c.job_id).first()

    questions, generated_by = interview_ai.generate_interview_questions(
        job_title=job.title,
        job_description=job.description or "",
        must_have_skills=job.must_have_skills or [],
        candidate_skills=c.parsed_skills or [],
        matched_skills=c.matched_skills or [],
        missing_skills=c.missing_skills or [],
        resume_text=c.resume_text or "",
    )

    # Replace previous auto-generated set
    db.query(models.InterviewQuestion).filter(
        models.InterviewQuestion.candidate_id == c.id
    ).delete()

    created = []
    for q in questions:
        iq = models.InterviewQuestion(
            candidate_id=c.id,
            category=q.get("category", "technical"),
            question_text=q.get("question_text", ""),
            rationale=q.get("rationale", ""),
            generated_by=generated_by,
        )
        db.add(iq)
        created.append(iq)

    db.add(models.Activity(
        candidate_id=c.id,
        actor="System",
        action="Interview questions generated",
        note=f"{len(created)} questions via {generated_by} engine.",
    ))
    db.commit()
    for iq in created:
        db.refresh(iq)
    return created


@router.get("/{candidate_id}/interview-questions", response_model=list[schemas.InterviewQuestionOut])
def list_questions(candidate_id: str, db: Session = Depends(get_db)):
    c = db.query(models.Candidate).filter(models.Candidate.id == candidate_id).first()
    if not c:
        raise HTTPException(404, "Candidate not found")
    return c.interview_questions
