from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/api/jobs", tags=["jobs"])


@router.get("", response_model=list[schemas.JobOut])
def list_jobs(db: Session = Depends(get_db)):
    jobs = db.query(models.Job).order_by(models.Job.created_at.desc()).all()
    result = []
    for job in jobs:
        count = db.query(func.count(models.Candidate.id)).filter(
            models.Candidate.job_id == job.id
        ).scalar()
        out = schemas.JobOut.model_validate(job)
        out.candidate_count = count or 0
        result.append(out)
    return result


@router.post("", response_model=schemas.JobOut)
def create_job(payload: schemas.JobCreate, db: Session = Depends(get_db)):
    job = models.Job(**payload.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    out = schemas.JobOut.model_validate(job)
    out.candidate_count = 0
    return out


@router.get("/{job_id}", response_model=schemas.JobOut)
def get_job(job_id: str, db: Session = Depends(get_db)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")
    count = db.query(func.count(models.Candidate.id)).filter(
        models.Candidate.job_id == job.id
    ).scalar()
    out = schemas.JobOut.model_validate(job)
    out.candidate_count = count or 0
    return out


@router.patch("/{job_id}", response_model=schemas.JobOut)
def update_job(job_id: str, payload: schemas.JobUpdate, db: Session = Depends(get_db)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(job, field, value)
    db.commit()
    db.refresh(job)
    count = db.query(func.count(models.Candidate.id)).filter(
        models.Candidate.job_id == job.id
    ).scalar()
    out = schemas.JobOut.model_validate(job)
    out.candidate_count = count or 0
    return out


@router.delete("/{job_id}")
def delete_job(job_id: str, db: Session = Depends(get_db)):
    job = db.query(models.Job).filter(models.Job.id == job_id).first()
    if not job:
        raise HTTPException(404, "Job not found")
    db.delete(job)
    db.commit()
    return {"ok": True}
