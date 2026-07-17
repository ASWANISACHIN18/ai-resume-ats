import enum
import uuid
from datetime import datetime

from sqlalchemy import (
    Column, String, Text, Float, Integer, ForeignKey, DateTime, Enum, JSON
)
from sqlalchemy.orm import relationship

from app.database import Base


def gen_uuid():
    return str(uuid.uuid4())


class Stage(str, enum.Enum):
    applied = "applied"
    screening = "screening"
    interview = "interview"
    offer = "offer"
    hired = "hired"
    rejected = "rejected"


class Job(Base):
    __tablename__ = "jobs"

    id = Column(String, primary_key=True, default=gen_uuid)
    title = Column(String, nullable=False)
    department = Column(String, nullable=True)
    location = Column(String, nullable=True)
    employment_type = Column(String, default="Full-time")
    seniority = Column(String, default="Mid-level")
    description = Column(Text, default="")
    must_have_skills = Column(JSON, default=list)
    nice_to_have_skills = Column(JSON, default=list)
    min_experience_years = Column(Integer, default=0)
    status = Column(String, default="open")  # open | closed | draft
    created_at = Column(DateTime, default=datetime.utcnow)

    candidates = relationship("Candidate", back_populates="job", cascade="all, delete-orphan")


class Candidate(Base):
    __tablename__ = "candidates"

    id = Column(String, primary_key=True, default=gen_uuid)
    job_id = Column(String, ForeignKey("jobs.id"), nullable=False)

    name = Column(String, nullable=False)
    email = Column(String, nullable=True)
    phone = Column(String, nullable=True)

    resume_filename = Column(String, nullable=True)
    resume_text = Column(Text, default="")

    parsed_skills = Column(JSON, default=list)
    parsed_education = Column(JSON, default=list)
    parsed_experience_years = Column(Float, default=0)

    overall_match_score = Column(Float, default=0)
    skill_match_score = Column(Float, default=0)
    semantic_match_score = Column(Float, default=0)
    experience_match_score = Column(Float, default=0)
    matched_skills = Column(JSON, default=list)
    missing_skills = Column(JSON, default=list)

    stage = Column(Enum(Stage), default=Stage.applied)
    source = Column(String, default="Direct Upload")

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    job = relationship("Job", back_populates="candidates")
    interview_questions = relationship(
        "InterviewQuestion", back_populates="candidate", cascade="all, delete-orphan"
    )
    activities = relationship(
        "Activity", back_populates="candidate", cascade="all, delete-orphan",
        order_by="desc(Activity.created_at)"
    )


class InterviewQuestion(Base):
    __tablename__ = "interview_questions"

    id = Column(String, primary_key=True, default=gen_uuid)
    candidate_id = Column(String, ForeignKey("candidates.id"), nullable=False)
    category = Column(String, default="technical")  # technical | behavioral | gap-probe | role-fit
    question_text = Column(Text, nullable=False)
    rationale = Column(Text, default="")
    generated_by = Column(String, default="template")  # template | claude
    created_at = Column(DateTime, default=datetime.utcnow)

    candidate = relationship("Candidate", back_populates="interview_questions")


class Activity(Base):
    __tablename__ = "activities"

    id = Column(String, primary_key=True, default=gen_uuid)
    candidate_id = Column(String, ForeignKey("candidates.id"), nullable=False)
    actor = Column(String, default="System")
    action = Column(String, nullable=False)
    note = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    candidate = relationship("Candidate", back_populates="activities")
