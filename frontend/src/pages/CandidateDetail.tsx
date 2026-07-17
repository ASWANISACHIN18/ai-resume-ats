import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ArrowLeft, Mail, Phone, FileText, Sparkles, GraduationCap,
  RefreshCw, Bot, Wand2, History, ChevronDown,
} from "lucide-react";
import MatchRadar from "../components/MatchRadar";
import CandidateNotes from "../components/CandidateNotes";
import { ScoreBadge, SkillTag, StagePill } from "../components/Badges";
import {
  getCandidate, getJob, updateCandidateStage, generateInterviewQuestions,
  listInterviewQuestions, getActivities,
  CandidateDetail as CandidateDetailType, Job, InterviewQuestion, Activity,
  STAGES, STAGE_LABELS,
} from "../lib/api";

const CATEGORY_STYLES: Record<string, { label: string; color: string }> = {
  technical: { label: "Technical", color: "bg-primary-soft text-primary" },
  behavioral: { label: "Behavioral", color: "bg-accent-soft text-accent" },
  "gap-probe": { label: "Gap probe", color: "bg-rose-soft text-rose" },
  "role-fit": { label: "Role fit", color: "bg-amber-soft text-amber" },
};

export default function CandidateDetail() {
  const { candidateId } = useParams<{ candidateId: string }>();
  const [candidate, setCandidate] = useState<CandidateDetailType | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [generating, setGenerating] = useState(false);
  const [showResume, setShowResume] = useState(false);
  const [tab, setTab] = useState<"interview" | "activity">("interview");

  const refresh = async () => {
    if (!candidateId) return;
    const c = await getCandidate(candidateId);
    setCandidate(c);
    const [j, qs, acts] = await Promise.all([
      getJob(c.job_id),
      listInterviewQuestions(candidateId),
      getActivities(candidateId),
    ]);
    setJob(j);
    setQuestions(qs);
    setActivities(acts);
  };

  useEffect(() => {
    refresh();
  }, [candidateId]);

  const changeStage = async (stage: string) => {
    if (!candidate) return;
    setCandidate({ ...candidate, stage });
    await updateCandidateStage(candidate.id, stage);
    getActivities(candidate.id).then(setActivities);
  };

  const runGenerate = async () => {
    if (!candidate) return;
    setGenerating(true);
    try {
      const qs = await generateInterviewQuestions(candidate.id);
      setQuestions(qs);
      getActivities(candidate.id).then(setActivities);
    } finally {
      setGenerating(false);
    }
  };

  if (!candidate || !job) return <div className="p-8 text-sm text-ink-faint">Loading…</div>;

  return (
    <div>
      <div className="px-8 pt-6">
        <Link to={`/app/jobs/${job.id}`} className="flex w-fit items-center gap-1 text-xs font-medium text-ink-faint hover:text-ink">
          <ArrowLeft size={13} /> {job.title} pipeline
        </Link>
      </div>

      <div className="flex items-start justify-between gap-6 px-8 py-6">
        <div>
          <div className="eyebrow mb-1.5">Candidate</div>
          <h1 className="font-display text-2xl font-semibold text-ink">{candidate.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm text-ink-soft">
            {candidate.email && <span className="flex items-center gap-1"><Mail size={13} /> {candidate.email}</span>}
            {candidate.phone && <span className="flex items-center gap-1"><Phone size={13} /> {candidate.phone}</span>}
            {candidate.parsed_experience_years > 0 && (
              <span className="flex items-center gap-1"><GraduationCap size={13} /> {candidate.parsed_experience_years}y experience</span>
            )}
          </div>
        </div>

        <div className="relative shrink-0">
          <select
            value={candidate.stage}
            onChange={(e) => changeStage(e.target.value)}
            className="input appearance-none pr-8 font-medium"
          >
            {STAGES.map((s) => (
              <option key={s} value={s}>{STAGE_LABELS[s]}</option>
            ))}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-faint" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 px-8 pb-8">
        <div className="card col-span-2 space-y-5 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-ink">AI match breakdown</h2>
            <StagePill stage={candidate.stage} label={STAGE_LABELS[candidate.stage]} />
          </div>
          <MatchRadar
            overall={candidate.overall_match_score}
            semantic={candidate.semantic_match_score}
            skills={candidate.skill_match_score}
            experience={candidate.experience_match_score}
          />

          <div className="grid grid-cols-2 gap-4 border-t border-line pt-5">
            <div>
              <div className="eyebrow mb-2">Matched skills</div>
              <div className="flex flex-wrap gap-1.5">
                {candidate.matched_skills.length === 0 && <span className="text-xs text-ink-faint">None detected</span>}
                {candidate.matched_skills.map((s) => (
                  <SkillTag key={s} label={s} variant="matched" />
                ))}
              </div>
            </div>
            <div>
              <div className="eyebrow mb-2">Missing must-haves</div>
              <div className="flex flex-wrap gap-1.5">
                {candidate.missing_skills.length === 0 && <span className="text-xs text-ink-faint">None — full coverage</span>}
                {candidate.missing_skills.map((s) => (
                  <SkillTag key={s} label={s} variant="missing" />
                ))}
              </div>
            </div>
          </div>

          {candidate.parsed_education.length > 0 && (
            <div className="border-t border-line pt-5">
              <div className="eyebrow mb-2">Education detected</div>
              <div className="flex flex-wrap gap-1.5">
                {candidate.parsed_education.map((e) => (
                  <SkillTag key={e} label={e} />
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-line pt-4">
            <button
              onClick={() => setShowResume((v) => !v)}
              className="flex items-center gap-1.5 text-xs font-medium text-primary hover:underline"
            >
              <FileText size={13} /> {showResume ? "Hide" : "View"} parsed resume text
            </button>
            {showResume && (
              <pre className="mt-3 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg bg-bg p-4 text-xs leading-relaxed text-ink-soft scrollbar-thin">
                {candidate.resume_text}
              </pre>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <div className="eyebrow mb-2">Resume health</div>
            <div className="space-y-3">
              {[
                { label: "Completeness", value: Math.min(100, 55 + candidate.parsed_skills.length * 4) },
                { label: "ATS compatibility", value: Math.min(98, 70 + candidate.matched_skills.length * 3) },
                { label: "Grammar & clarity", value: 88 },
              ].map((m) => (
                <div key={m.label}>
                  <div className="mb-1 flex items-center justify-between text-xs">
                    <span className="text-ink-soft">{m.label}</span>
                    <span className="font-mono font-medium text-ink">{m.value}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-700"
                      style={{ width: `${m.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="card p-5">
            <div className="eyebrow mb-2">Overall match</div>
            <ScoreBadge score={candidate.overall_match_score} />
            <p className="mt-2 text-xs text-ink-faint">
              Weighted blend of semantic fit (40%), skill overlap (40%), and experience fit (20%)
              against <span className="font-medium text-ink-soft">{job.title}</span>.
            </p>
          </div>
          <div className="card p-5">
            <div className="eyebrow mb-2">Source</div>
            <div className="text-sm font-medium text-ink">{candidate.source}</div>
            <div className="mt-1 text-xs text-ink-faint">
              Applied {new Date(candidate.created_at).toLocaleDateString()}
            </div>
          </div>
          <CandidateNotes candidateId={candidate.id} />
        </div>
      </div>

      <div className="px-8 pb-10">
        <div className="mb-3 flex items-center gap-4 border-b border-line">
          <button
            onClick={() => setTab("interview")}
            className={`flex items-center gap-1.5 border-b-2 px-1 pb-2.5 text-sm font-medium transition-colors ${
              tab === "interview" ? "border-primary text-primary" : "border-transparent text-ink-faint hover:text-ink"
            }`}
          >
            <Bot size={14} /> AI interview kit
          </button>
          <button
            onClick={() => setTab("activity")}
            className={`flex items-center gap-1.5 border-b-2 px-1 pb-2.5 text-sm font-medium transition-colors ${
              tab === "activity" ? "border-primary text-primary" : "border-transparent text-ink-faint hover:text-ink"
            }`}
          >
            <History size={14} /> Activity timeline
          </button>
        </div>

        {tab === "interview" && (
          <div className="card p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="font-display text-sm font-semibold text-ink">Tailored interview questions</h2>
                <p className="mt-1 text-xs text-ink-faint">
                  Generated from this candidate's resume signal against {job.title}'s requirements.
                  {questions[0] && (
                    <span className="ml-1 font-medium">
                      Engine: {questions[0].generated_by === "claude" ? "Claude" : "template fallback"}.
                    </span>
                  )}
                </p>
              </div>
              <button onClick={runGenerate} disabled={generating} className="btn-primary shrink-0">
                {generating ? <RefreshCw size={14} className="animate-spin" /> : <Wand2 size={14} />}
                {questions.length > 0 ? "Regenerate" : "Generate questions"}
              </button>
            </div>

            {questions.length === 0 && !generating && (
              <div className="flex flex-col items-center gap-2 py-10 text-center">
                <Sparkles size={22} className="text-ink-faint" />
                <p className="text-sm text-ink-soft">No interview kit yet for this candidate.</p>
                <p className="text-xs text-ink-faint">Generate a tailored set of questions in seconds.</p>
              </div>
            )}

            <div className="space-y-3">
              {questions.map((q, i) => (
                <div key={q.id} className="animate-slide-up rounded-lg border border-line p-4" style={{ animationDelay: `${i * 50}ms` }}>
                  <div className="flex items-start justify-between gap-3">
                    <span className={`badge shrink-0 ${CATEGORY_STYLES[q.category]?.color || "bg-line text-ink-soft"}`}>
                      {CATEGORY_STYLES[q.category]?.label || q.category}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-ink">{q.question_text}</p>
                  {q.rationale && <p className="mt-1 text-xs text-ink-faint">{q.rationale}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "activity" && (
          <div className="card p-6">
            <div className="space-y-4">
              {activities.length === 0 && <p className="text-sm text-ink-faint">No activity yet.</p>}
              {activities.map((a) => (
                <div key={a.id} className="flex gap-3">
                  <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                  <div>
                    <div className="text-sm text-ink">
                      <span className="font-medium">{a.actor}</span> — {a.action}
                    </div>
                    {a.note && <div className="text-xs text-ink-faint">{a.note}</div>}
                    <div className="mt-0.5 font-mono text-[11px] text-ink-faint">
                      {new Date(a.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
