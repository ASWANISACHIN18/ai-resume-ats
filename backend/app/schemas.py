from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class JobCreate(BaseModel):
    title: str
    department: Optional[str] = None
    location: Optional[str] = None
    employment_type: str = "Full-time"
    seniority: str = "Mid-level"
    description: str = ""
    must_have_skills: list[str] = []
    nice_to_have_skills: list[str] = []
    min_experience_years: int = 0


class JobUpdate(BaseModel):
    title: Optional[str] = None
    department: Optional[str] = None
    location: Optional[str] = None
    employment_type: Optional[str] = None
    seniority: Optional[str] = None
    description: Optional[str] = None
    must_have_skills: Optional[list[str]] = None
    nice_to_have_skills: Optional[list[str]] = None
    min_experience_years: Optional[int] = None
    status: Optional[str] = None


class JobOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    title: str
    department: Optional[str]
    location: Optional[str]
    employment_type: str
    seniority: str
    description: str
    must_have_skills: list[str]
    nice_to_have_skills: list[str]
    min_experience_years: int
    status: str
    created_at: datetime
    candidate_count: int = 0


class CandidateOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    job_id: str
    name: str
    email: Optional[str]
    phone: Optional[str]
    resume_filename: Optional[str]
    parsed_skills: list[str]
    parsed_education: list[str]
    parsed_experience_years: float
    overall_match_score: float
    skill_match_score: float
    semantic_match_score: float
    experience_match_score: float
    matched_skills: list[str]
    missing_skills: list[str]
    stage: str
    source: str
    created_at: datetime
    updated_at: datetime


class CandidateDetailOut(CandidateOut):
    resume_text: str


class StageUpdate(BaseModel):
    stage: str
    note: Optional[str] = None


class InterviewQuestionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    category: str
    question_text: str
    rationale: str
    generated_by: str
    created_at: datetime


class ActivityOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    actor: str
    action: str
    note: str
    created_at: datetime
