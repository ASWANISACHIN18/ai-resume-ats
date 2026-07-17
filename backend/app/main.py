from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.config import settings
from app.routers import jobs, candidates, analytics

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.app_name,
    description="Resume parsing, semantic matching, AI interview generation, "
                 "and recruiter workflow analytics for an enterprise HR platform.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(jobs.router)
app.include_router(candidates.router)
app.include_router(analytics.router)


@app.get("/api/health")
def health():
    return {"status": "ok", "service": settings.app_name}
