"""
Resume parsing service.

Extracts raw text from PDF/DOCX resumes, then applies rule-based NLP
(regex + curated skill taxonomy) to pull out structured signal:
contact info, skills, education, and estimated years of experience.
"""
import io
import re
from datetime import datetime

import docx
import pdfplumber

SKILL_TAXONOMY = [
    # Languages
    "Python", "JavaScript", "TypeScript", "Java", "C++", "C#", "Go", "Rust",
    "Ruby", "PHP", "Swift", "Kotlin", "Scala", "R", "SQL", "MATLAB",
    # Web / Frontend
    "React", "Vue", "Angular", "Next.js", "Redux", "HTML", "CSS", "Tailwind",
    "Svelte", "jQuery", "Webpack",
    # Backend / Frameworks
    "Node.js", "Express", "Django", "Flask", "FastAPI", "Spring", "Spring Boot",
    "Ruby on Rails", ".NET", "GraphQL", "REST", "gRPC", "Microservices",
    # Data / ML
    "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "Scikit-learn",
    "Pandas", "NumPy", "NLP", "Computer Vision", "Data Science", "Data Analysis",
    "Data Engineering", "ETL", "Spark", "Hadoop", "Airflow", "Statistics",
    # Cloud / DevOps
    "AWS", "Azure", "GCP", "Docker", "Kubernetes", "Terraform", "CI/CD",
    "Jenkins", "GitHub Actions", "Linux", "Ansible", "Nginx",
    # Databases
    "PostgreSQL", "MySQL", "MongoDB", "Redis", "Elasticsearch", "DynamoDB",
    "Cassandra", "SQLite", "Oracle",
    # Product / Design / Soft
    "Product Management", "Agile", "Scrum", "Jira", "Figma", "UX Research",
    "UI Design", "A/B Testing", "Stakeholder Management", "Leadership",
    "Project Management", "Communication", "Team Management", "Roadmapping",
    # Other enterprise
    "Salesforce", "SAP", "Tableau", "Power BI", "Excel", "Git", "Kafka",
]

EDUCATION_KEYWORDS = [
    "PhD", "Ph.D", "Doctorate", "Master", "M.S.", "MSc", "M.Tech", "MBA",
    "Bachelor", "B.S.", "BSc", "B.Tech", "B.E.", "Associate Degree",
]

DEGREE_PATTERN = re.compile(
    r"(Bachelor(?:'s)?|Master(?:'s)?|PhD|Ph\.D|Doctorate|MBA|B\.?S\.?|M\.?S\.?|B\.?Tech|M\.?Tech|B\.?E\.?)"
    r"[^\n,.]{0,80}?(?:in|of)?\s*([A-Z][A-Za-z&\s]{3,60})",
    re.IGNORECASE,
)

EMAIL_PATTERN = re.compile(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}")
PHONE_PATTERN = re.compile(r"(\+?\d{1,3}[\s.-]?)?(\(?\d{2,4}\)?[\s.-]?){2,4}\d{3,4}")
YEAR_RANGE_PATTERN = re.compile(
    r"(19|20)\d{2}\s*(?:-|–|to)\s*((?:19|20)\d{2}|present|current)", re.IGNORECASE
)


def extract_text(file_bytes: bytes, filename: str) -> str:
    lower = filename.lower()
    if lower.endswith(".pdf"):
        return _extract_pdf(file_bytes)
    if lower.endswith(".docx"):
        return _extract_docx(file_bytes)
    if lower.endswith(".txt"):
        return file_bytes.decode("utf-8", errors="ignore")
    raise ValueError("Unsupported file type. Please upload PDF, DOCX, or TXT.")


def _extract_pdf(file_bytes: bytes) -> str:
    text_parts = []
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        for page in pdf.pages:
            page_text = page.extract_text() or ""
            text_parts.append(page_text)
    return "\n".join(text_parts)


def _extract_docx(file_bytes: bytes) -> str:
    document = docx.Document(io.BytesIO(file_bytes))
    return "\n".join(p.text for p in document.paragraphs)


def guess_name(text: str, filename: str) -> str:
    lines = [l.strip() for l in text.splitlines() if l.strip()]
    for line in lines[:5]:
        # A plausible name line: 2-4 words, mostly alphabetic, no @ or digits
        words = line.split()
        if 1 < len(words) <= 4 and not any(ch.isdigit() for ch in line) and "@" not in line:
            letters_ratio = sum(c.isalpha() or c.isspace() for c in line) / max(len(line), 1)
            if letters_ratio > 0.85 and line[0].isupper():
                return line.title() if line.isupper() else line
    # fallback to filename
    stem = filename.rsplit(".", 1)[0]
    stem = re.sub(r"[_\-]+", " ", stem)
    stem = re.sub(r"\bresume\b|\bcv\b", "", stem, flags=re.IGNORECASE).strip()
    return stem.title() or "Unknown Candidate"


def extract_contact(text: str) -> dict:
    email_match = EMAIL_PATTERN.search(text)
    phone_match = PHONE_PATTERN.search(text)
    return {
        "email": email_match.group(0) if email_match else None,
        "phone": phone_match.group(0).strip() if phone_match else None,
    }


def extract_skills(text: str) -> list[str]:
    found = []
    lower_text = text.lower()
    for skill in SKILL_TAXONOMY:
        pattern = r"(?<![a-zA-Z0-9])" + re.escape(skill.lower()) + r"(?![a-zA-Z0-9])"
        if re.search(pattern, lower_text):
            found.append(skill)
    return found


def extract_education(text: str) -> list[str]:
    results = []
    for match in DEGREE_PATTERN.finditer(text):
        degree = match.group(1).strip()
        field = match.group(2).strip() if match.group(2) else ""
        field = re.sub(r"\s{2,}", " ", field)[:60]
        field = re.sub(r"^(?:in|of)\s+", "", field, flags=re.IGNORECASE).strip()
        label = f"{degree} – {field}" if field else degree
        if label not in results:
            results.append(label)
    return results[:6]


def estimate_experience_years(text: str) -> float:
    # Collect all 4-digit years mentioned in the document and use the span
    # between the earliest and latest as a proxy for career length.
    full_years = [int(y) for y in re.findall(r"\b((?:19|20)\d{2})\b", text)]
    current_year = datetime.utcnow().year
    if full_years:
        earliest = min(full_years)
        latest = max(full_years)
        latest = min(latest, current_year)
        span = max(0, latest - earliest)
        # cap unrealistic spans (e.g. birth year included) at 40 years
        return float(min(span, 40))
    # fallback: search explicit "X years of experience"
    exp_match = re.search(r"(\d+(?:\.\d+)?)\+?\s*years?\s+(?:of\s+)?experience", text, re.IGNORECASE)
    if exp_match:
        return float(exp_match.group(1))
    return 0.0


def parse_resume(file_bytes: bytes, filename: str) -> dict:
    text = extract_text(file_bytes, filename)
    if not text.strip():
        raise ValueError("Could not extract any text from this file. Try a different format.")

    contact = extract_contact(text)
    return {
        "name": guess_name(text, filename),
        "email": contact["email"],
        "phone": contact["phone"],
        "skills": extract_skills(text),
        "education": extract_education(text),
        "experience_years": estimate_experience_years(text),
        "raw_text": text,
    }
