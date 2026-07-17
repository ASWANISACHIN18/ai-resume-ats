"""
Semantic matching engine.

Combines three signals into an overall match score:
  1. Semantic similarity between resume text and job description (TF-IDF + cosine)
  2. Skill overlap against the job's must-have / nice-to-have taxonomy
  3. Experience fit against the job's minimum years requirement

This is a transparent, explainable scoring model (weights are configurable)
rather than an opaque black box -- useful for showing recruiters *why*
a candidate scored the way they did.
"""
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

WEIGHTS = {
    "semantic": 0.4,
    "skills": 0.4,
    "experience": 0.2,
}


def semantic_similarity(resume_text: str, job_description: str) -> float:
    if not resume_text.strip() or not job_description.strip():
        return 0.0
    try:
        vectorizer = TfidfVectorizer(stop_words="english", max_features=5000)
        tfidf = vectorizer.fit_transform([resume_text, job_description])
        score = cosine_similarity(tfidf[0:1], tfidf[1:2])[0][0]
        return round(float(score) * 100, 1)
    except ValueError:
        return 0.0


def skill_overlap(candidate_skills: list[str], must_have: list[str], nice_to_have: list[str]) -> dict:
    cand_lower = {s.lower() for s in candidate_skills}
    must_lower = [s for s in must_have if s]
    nice_lower = [s for s in nice_to_have if s]

    matched_must = [s for s in must_lower if s.lower() in cand_lower]
    matched_nice = [s for s in nice_lower if s.lower() in cand_lower]
    missing_must = [s for s in must_lower if s.lower() not in cand_lower]

    total_required = len(must_lower) or 1
    must_score = len(matched_must) / total_required

    nice_bonus = 0.0
    if nice_lower:
        nice_bonus = (len(matched_nice) / len(nice_lower)) * 0.15

    score = min(1.0, must_score + nice_bonus) * 100
    return {
        "score": round(score, 1),
        "matched_skills": matched_must + matched_nice,
        "missing_skills": missing_must,
    }


def experience_fit(candidate_years: float, min_years: int) -> float:
    if min_years <= 0:
        return 100.0
    if candidate_years >= min_years:
        # small bonus for extra experience, capped
        overshoot = min((candidate_years - min_years) / max(min_years, 1), 0.5)
        return round(min(100.0, 85 + overshoot * 30), 1)
    ratio = candidate_years / min_years
    return round(max(0.0, ratio * 85), 1)


def score_candidate(
    resume_text: str,
    candidate_skills: list[str],
    candidate_years: float,
    job_description: str,
    must_have_skills: list[str],
    nice_to_have_skills: list[str],
    min_experience_years: int,
) -> dict:
    sem_score = semantic_similarity(resume_text, job_description)
    skills = skill_overlap(candidate_skills, must_have_skills, nice_to_have_skills)
    exp_score = experience_fit(candidate_years, min_experience_years)

    overall = (
        sem_score * WEIGHTS["semantic"]
        + skills["score"] * WEIGHTS["skills"]
        + exp_score * WEIGHTS["experience"]
    )

    return {
        "overall_match_score": round(overall, 1),
        "semantic_match_score": sem_score,
        "skill_match_score": skills["score"],
        "experience_match_score": exp_score,
        "matched_skills": skills["matched_skills"],
        "missing_skills": skills["missing_skills"],
    }
