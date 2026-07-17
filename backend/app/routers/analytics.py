from collections import Counter

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app import models

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/overview")
def overview(db: Session = Depends(get_db)):
    total_jobs = db.query(func.count(models.Job.id)).scalar() or 0
    open_jobs = db.query(func.count(models.Job.id)).filter(models.Job.status == "open").scalar() or 0
    total_candidates = db.query(func.count(models.Candidate.id)).scalar() or 0
    avg_score = db.query(func.avg(models.Candidate.overall_match_score)).scalar() or 0
    hired = db.query(func.count(models.Candidate.id)).filter(
        models.Candidate.stage == models.Stage.hired
    ).scalar() or 0
    rejected = db.query(func.count(models.Candidate.id)).filter(
        models.Candidate.stage == models.Stage.rejected
    ).scalar() or 0
    in_progress = total_candidates - hired - rejected

    return {
        "total_jobs": total_jobs,
        "open_jobs": open_jobs,
        "total_candidates": total_candidates,
        "avg_match_score": round(float(avg_score), 1),
        "hired": hired,
        "rejected": rejected,
        "in_progress": max(0, in_progress),
    }


@router.get("/pipeline")
def pipeline(job_id: str | None = None, db: Session = Depends(get_db)):
    q = db.query(models.Candidate.stage, func.count(models.Candidate.id)).group_by(models.Candidate.stage)
    if job_id:
        q = q.filter(models.Candidate.job_id == job_id)
    rows = q.all()
    counts = {stage.value: 0 for stage in models.Stage}
    for stage, count in rows:
        key = stage.value if hasattr(stage, "value") else stage
        counts[key] = count
    return counts


@router.get("/skills")
def top_skills(limit: int = 12, db: Session = Depends(get_db)):
    candidates = db.query(models.Candidate.parsed_skills).all()
    counter = Counter()
    for (skills,) in candidates:
        for s in (skills or []):
            counter[s] += 1
    return [{"skill": skill, "count": count} for skill, count in counter.most_common(limit)]


@router.get("/score-distribution")
def score_distribution(db: Session = Depends(get_db)):
    buckets = {"0-20": 0, "20-40": 0, "40-60": 0, "60-80": 0, "80-100": 0}
    scores = db.query(models.Candidate.overall_match_score).all()
    for (score,) in scores:
        score = score or 0
        if score < 20:
            buckets["0-20"] += 1
        elif score < 40:
            buckets["20-40"] += 1
        elif score < 60:
            buckets["40-60"] += 1
        elif score < 80:
            buckets["60-80"] += 1
        else:
            buckets["80-100"] += 1
    return buckets


@router.get("/jobs-summary")
def jobs_summary(db: Session = Depends(get_db)):
    jobs = db.query(models.Job).all()
    summary = []
    for job in jobs:
        candidates = db.query(models.Candidate).filter(models.Candidate.job_id == job.id).all()
        avg_score = (
            sum(c.overall_match_score for c in candidates) / len(candidates)
            if candidates else 0
        )
        summary.append({
            "job_id": job.id,
            "title": job.title,
            "candidate_count": len(candidates),
            "avg_match_score": round(avg_score, 1),
            "hired": sum(1 for c in candidates if c.stage == models.Stage.hired),
        })
    return summary
