"""
AI interview question generator.

If ANTHROPIC_API_KEY is configured, generates tailored interview questions
by sending the job requirements + candidate resume signal to Claude.
Otherwise, falls back to a deterministic template engine so the feature
still works end-to-end in a demo/offline environment.
"""
import json
import re

from app.config import settings

FALLBACK_TECHNICAL_BANK = {
    "default": [
        "Walk me through a project where {skill} was central to your solution. What tradeoffs did you make?",
        "How would you debug a production issue involving {skill}? Describe your process end to end.",
        "What's a mistake you've made while working with {skill}, and what did you change afterward?",
    ],
}

BEHAVIORAL_BANK = [
    "Tell me about a time you disagreed with a technical decision. How did you handle it?",
    "Describe a project that didn't go as planned. What did you do when you realized it was off track?",
    "How do you prioritize when you have more requests than time?",
    "Tell me about a time you had to learn something unfamiliar quickly to unblock a project.",
]


def _template_questions(job_title: str, must_have_skills: list[str], missing_skills: list[str], matched_skills: list[str]) -> list[dict]:
    questions = []

    for skill in matched_skills[:3]:
        template = FALLBACK_TECHNICAL_BANK["default"][len(questions) % len(FALLBACK_TECHNICAL_BANK["default"])]
        questions.append({
            "category": "technical",
            "question_text": template.format(skill=skill),
            "rationale": f"Candidate's resume lists {skill}; verify depth vs. keyword match.",
        })

    for skill in missing_skills[:2]:
        questions.append({
            "category": "gap-probe",
            "question_text": f"This role leans on {skill}, which isn't explicit on your resume. "
                              f"What's your experience with it, even if indirect?",
            "rationale": f"{skill} is a must-have for the role but wasn't detected on the resume.",
        })

    for q in BEHAVIORAL_BANK[:2]:
        questions.append({
            "category": "behavioral",
            "question_text": q,
            "rationale": "Standard behavioral probe for team fit and ownership.",
        })

    questions.append({
        "category": "role-fit",
        "question_text": f"What draws you to the {job_title} role specifically, versus similar roles elsewhere?",
        "rationale": "Assess motivation and role alignment beyond skills match.",
    })

    return questions


def _claude_questions(job_title: str, job_description: str, must_have_skills: list[str],
                       candidate_skills: list[str], missing_skills: list[str],
                       resume_excerpt: str) -> list[dict] | None:
    if not settings.anthropic_api_key:
        return None

    try:
        import anthropic
        client = anthropic.Anthropic(api_key=settings.anthropic_api_key)

        prompt = f"""You are helping a recruiter prepare a structured interview.

Job title: {job_title}
Job description: {job_description[:1500]}
Must-have skills: {', '.join(must_have_skills) or 'none specified'}

Candidate's detected skills: {', '.join(candidate_skills) or 'none detected'}
Skills the candidate's resume is missing relative to the job: {', '.join(missing_skills) or 'none'}
Resume excerpt: {resume_excerpt[:1500]}

Generate exactly 7 interview questions as a JSON array. Each item must have:
- "category": one of "technical", "behavioral", "gap-probe", "role-fit"
- "question_text": the question itself
- "rationale": one sentence on why this question matters for this candidate/role

Cover: 3 technical questions tied to specific things on the resume, 2 gap-probe
questions about missing must-have skills (skip if none missing), 1-2 behavioral
questions, 1 role-fit question. Respond with ONLY the JSON array, no prose, no
markdown fences."""

        response = client.messages.create(
            model="claude-sonnet-4-6",
            max_tokens=1500,
            messages=[{"role": "user", "content": prompt}],
        )
        text = "".join(block.text for block in response.content if block.type == "text")
        text = re.sub(r"^```json|```$", "", text.strip(), flags=re.MULTILINE).strip()
        parsed = json.loads(text)
        for item in parsed:
            item.setdefault("rationale", "")
        return parsed
    except Exception:
        # Any API/parsing failure silently falls back to templates so the
        # feature never breaks the candidate workflow.
        return None


def generate_interview_questions(
    job_title: str,
    job_description: str,
    must_have_skills: list[str],
    candidate_skills: list[str],
    matched_skills: list[str],
    missing_skills: list[str],
    resume_text: str,
) -> tuple[list[dict], str]:
    claude_result = _claude_questions(
        job_title, job_description, must_have_skills, candidate_skills, missing_skills, resume_text
    )
    if claude_result:
        return claude_result, "claude"

    return _template_questions(job_title, must_have_skills, missing_skills, matched_skills), "template"
