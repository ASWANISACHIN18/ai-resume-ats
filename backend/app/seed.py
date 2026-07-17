"""
Seeds a handful of demo job postings on first boot so the dashboard,
kanban board, and analytics views have something to show immediately.
Safe to run multiple times -- it no-ops if jobs already exist.
"""
from app.database import SessionLocal, Base, engine
from app import models

DEMO_JOBS = [
    dict(
        title="Senior Backend Engineer",
        department="Engineering",
        location="Remote (US)",
        employment_type="Full-time",
        seniority="Senior",
        description=(
            "We're looking for a Senior Backend Engineer to design and scale our "
            "core services. You'll work with Python, FastAPI, PostgreSQL, and "
            "Docker/Kubernetes to build reliable, high-throughput systems. Strong "
            "experience with REST APIs, microservices, and cloud infrastructure "
            "(AWS or GCP) required. You'll partner closely with product and data "
            "teams, mentor junior engineers, and own services end to end."
        ),
        must_have_skills=["Python", "FastAPI", "PostgreSQL", "Docker", "REST", "AWS"],
        nice_to_have_skills=["Kubernetes", "Kafka", "Redis", "CI/CD"],
        min_experience_years=5,
        status="open",
    ),
    dict(
        title="Product Designer, HR Platform",
        department="Design",
        location="New York, NY",
        employment_type="Full-time",
        seniority="Mid-level",
        description=(
            "Design end-to-end experiences for recruiters and hiring managers "
            "across our enterprise HR platform. You'll run UX research, build "
            "prototypes in Figma, and partner with engineering to ship "
            "accessible, data-dense interfaces used by thousands of recruiters "
            "daily. Experience designing dashboards or workflow tools is a plus."
        ),
        must_have_skills=["Figma", "UX Research", "UI Design"],
        nice_to_have_skills=["A/B Testing", "Data Analysis"],
        min_experience_years=3,
        status="open",
    ),
    dict(
        title="Machine Learning Engineer - NLP",
        department="Data Science",
        location="Remote (Global)",
        employment_type="Full-time",
        seniority="Mid-level",
        description=(
            "Build and ship NLP models that power resume parsing and semantic "
            "candidate matching. You'll work with PyTorch, scikit-learn, and "
            "large text corpora, and take models from notebook to production "
            "API. Experience with information extraction or search/ranking "
            "systems strongly preferred."
        ),
        must_have_skills=["Python", "Machine Learning", "NLP", "PyTorch"],
        nice_to_have_skills=["Scikit-learn", "Data Engineering", "FastAPI"],
        min_experience_years=3,
        status="open",
    ),
    dict(
        title="Technical Recruiter",
        department="People",
        location="Austin, TX",
        employment_type="Full-time",
        seniority="Mid-level",
        description=(
            "Own full-cycle recruiting for engineering roles: source, screen, "
            "and shepherd candidates through our pipeline. You'll partner with "
            "hiring managers on role scoping, run structured interviews, and "
            "use our ATS analytics to continuously improve time-to-hire."
        ),
        must_have_skills=["Stakeholder Management", "Communication"],
        nice_to_have_skills=["Project Management", "Excel"],
        min_experience_years=2,
        status="open",
    ),
]


def run():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        existing = db.query(models.Job).count()
        if existing > 0:
            print(f"Seed skipped -- {existing} job(s) already exist.")
            return
        for job_data in DEMO_JOBS:
            db.add(models.Job(**job_data))
        db.commit()
        print(f"Seeded {len(DEMO_JOBS)} demo jobs.")
    finally:
        db.close()


if __name__ == "__main__":
    run()
