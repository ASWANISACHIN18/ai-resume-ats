# Talent Signal — AI Resume Screening ATS

An enterprise-style Applicant Tracking System that parses resumes, scores
candidates against a job's requirements with an explainable AI matching
model, generates tailored interview questions, and gives recruiters a
drag-and-drop pipeline plus analytics dashboard to run the whole process.

Built as a full-stack, Dockerized reference project: **FastAPI + PostgreSQL**
on the backend, **React + TypeScript + Tailwind** on the frontend.

![status](https://img.shields.io/badge/status-demo--ready-4338CA)
![docker](https://img.shields.io/badge/docker-compose-2496ED?logo=docker&logoColor=white)
![license](https://img.shields.io/badge/license-MIT-black)

---

## Features

**Resume parsing**
- Upload PDF / DOCX / TXT resumes; text is extracted with `pdfplumber` / `python-docx`
- Rule-based extraction of name, email, phone, a 100+ term skill taxonomy, education, and estimated years of experience

**Semantic candidate matching**
- TF-IDF + cosine similarity between resume text and the job description (semantic fit)
- Skill-overlap scoring against must-have / nice-to-have skill lists
- Experience-fit scoring against the role's minimum years
- Combined into a transparent, weighted overall match score — every candidate shows *why* they scored the way they did, not just a number

**AI interview generation**
- Generates a tailored interview kit per candidate: technical questions tied to what's actually on their resume, "gap-probe" questions for missing must-have skills, behavioral, and role-fit questions
- Uses the Claude API when `ANTHROPIC_API_KEY` is set; falls back to a deterministic template engine otherwise, so the feature always works end-to-end

**Recruiter workflow**
- Job postings with structured requirements (must-have / nice-to-have skills, min. experience)
- Drag-and-drop Kanban pipeline: Applied → Screening → Interview → Offer → Hired / Rejected
- Per-candidate activity timeline (audit log of stage moves, scoring events, interview kit generation)

**Analytics**
- Pipeline funnel by stage, match-score distribution, skill demand, and match quality by role
- Live dashboard with animated stat cards

---

## Tech stack

| Layer     | Stack |
|-----------|-------|
| Frontend  | React 18, TypeScript, Vite, Tailwind CSS, Recharts, `@hello-pangea/dnd`, `lucide-react` |
| Backend   | FastAPI, SQLAlchemy, Pydantic v2, scikit-learn (TF-IDF matching), `pdfplumber`, `python-docx`, Anthropic SDK |
| Database  | PostgreSQL 16 |
| Infra     | Docker, Docker Compose, Nginx (frontend static + reverse proxy) |

---

## Architecture

```
┌─────────────────┐      /api/*       ┌──────────────────┐      SQL      ┌─────────────┐
│  React (Vite)    │ ────────────────▶ │  FastAPI backend  │ ────────────▶ │ PostgreSQL  │
│  served by Nginx │ ◀──────────────── │  (uvicorn)         │ ◀──────────── │             │
└─────────────────┘                    └─────────┬─────────┘               └─────────────┘
                                                  │
                                     ┌────────────┼─────────────┐
                                     ▼            ▼             ▼
                              resume_parser   matching    interview_ai
                              (pdfplumber /   (TF-IDF +   (Claude API or
                               python-docx)   skill/exp    template
                                               scoring)     fallback)
```

Each container is independently built and networked via Docker Compose:
`frontend` (Nginx, port 3000 → 80) talks to `backend` (Uvicorn, port 8000)
over the internal Docker network and proxies `/api/*` requests; `backend`
talks to `db` (Postgres, port 5433 → 5432).

---

## Running locally with Docker

**Prerequisites:** Docker and Docker Compose installed.

```bash
git clone <your-fork-url>
cd ai-resume-ats

# optional: enable real Claude-generated interview questions
cp .env.example .env
# then edit .env and set ANTHROPIC_API_KEY=sk-ant-...

docker compose up --build
```

Then open:
- **App:** http://localhost:3000
- **API docs (Swagger):** http://localhost:8000/docs

The database is seeded on first boot with four demo job postings (Senior
Backend Engineer, Product Designer, ML Engineer, Technical Recruiter) so
the dashboard isn't empty — upload a resume against any of them to see the
scoring pipeline in action.

To stop:

```bash
docker compose down          # keep data
docker compose down -v       # also wipe the database volume
```

---

## Running without Docker (local dev)

**Backend**
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
export DATABASE_URL=postgresql://ats_user:ats_password@localhost:5433/ats_db
python -m app.seed
uvicorn app.main:app --reload
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server proxies `/api` to `http://backend:8000` by default —
when running outside Docker, set `VITE_API_PROXY_TARGET=http://localhost:8000`.

---

## Project structure

```
ai-resume-ats/
├── backend/
│   ├── app/
│   │   ├── routers/        # jobs, candidates, analytics endpoints
│   │   ├── services/       # resume_parser, matching, interview_ai
│   │   ├── models.py       # SQLAlchemy models
│   │   ├── schemas.py      # Pydantic request/response models
│   │   ├── seed.py         # demo data seeding
│   │   └── main.py
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── pages/          # Dashboard, Jobs, JobDetail, CandidateDetail, Analytics
│   │   ├── components/     # PipelineBoard, MatchRadar, UploadResumeModal, ...
│   │   └── lib/api.ts      # typed API client
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml
└── .env.example
```

---

## Notes on the matching model

The match score is intentionally **explainable** rather than a single opaque
number from a black-box model:

```
overall_score = 0.4 × semantic_similarity   (TF-IDF cosine vs. job description)
              + 0.4 × skill_overlap          (must-have / nice-to-have coverage)
              + 0.2 × experience_fit         (years vs. role minimum)
```

Weights live in `backend/app/services/matching.py` and are trivial to tune
per organization.

## License

MIT — do whatever you'd like with this as a portfolio/reference project.
