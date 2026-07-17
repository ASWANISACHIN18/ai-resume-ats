import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, MapPin, Users, X } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { listJobs, createJob, Job } from "../lib/api";

function CreateJobModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [title, setTitle] = useState("");
  const [department, setDepartment] = useState("");
  const [location, setLocation] = useState("");
  const [seniority, setSeniority] = useState("Mid-level");
  const [description, setDescription] = useState("");
  const [mustHave, setMustHave] = useState("");
  const [niceToHave, setNiceToHave] = useState("");
  const [minExp, setMinExp] = useState(2);
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await createJob({
        title,
        department,
        location,
        seniority,
        description,
        must_have_skills: mustHave.split(",").map((s) => s.trim()).filter(Boolean),
        nice_to_have_skills: niceToHave.split(",").map((s) => s.trim()).filter(Boolean),
        min_experience_years: minExp,
      } as any);
      onCreated();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 animate-fade-in">
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface shadow-popover animate-slide-up scrollbar-thin">
        <div className="sticky top-0 flex items-center justify-between border-b border-line bg-surface px-5 py-4">
          <h2 className="font-display text-base font-semibold text-ink">New job posting</h2>
          <button onClick={onClose} className="rounded-md p-1 text-ink-faint hover:bg-bg hover:text-ink">
            <X size={18} />
          </button>
        </div>
        <div className="space-y-4 p-5">
          <div>
            <label className="eyebrow mb-1.5 block">Title</label>
            <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Senior Backend Engineer" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="eyebrow mb-1.5 block">Department</label>
              <input className="input" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Engineering" />
            </div>
            <div>
              <label className="eyebrow mb-1.5 block">Location</label>
              <input className="input" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Remote" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="eyebrow mb-1.5 block">Seniority</label>
              <select className="input" value={seniority} onChange={(e) => setSeniority(e.target.value)}>
                <option>Junior</option>
                <option>Mid-level</option>
                <option>Senior</option>
                <option>Staff</option>
                <option>Principal</option>
              </select>
            </div>
            <div>
              <label className="eyebrow mb-1.5 block">Min. years experience</label>
              <input type="number" min={0} className="input" value={minExp} onChange={(e) => setMinExp(Number(e.target.value))} />
            </div>
          </div>
          <div>
            <label className="eyebrow mb-1.5 block">Description</label>
            <textarea
              className="input min-h-[100px] resize-y"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Paste the job description here. This powers the semantic matching model."
            />
          </div>
          <div>
            <label className="eyebrow mb-1.5 block">Must-have skills (comma separated)</label>
            <input className="input" value={mustHave} onChange={(e) => setMustHave(e.target.value)} placeholder="Python, FastAPI, PostgreSQL" />
          </div>
          <div>
            <label className="eyebrow mb-1.5 block">Nice-to-have skills (comma separated)</label>
            <input className="input" value={niceToHave} onChange={(e) => setNiceToHave(e.target.value)} placeholder="Kubernetes, Redis" />
          </div>
          <button
            disabled={!title.trim() || saving}
            onClick={submit}
            className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving ? "Creating…" : "Create job posting"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Jobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    setLoading(true);
    listJobs().then((j) => {
      setJobs(j);
      setLoading(false);
    });
  };

  useEffect(refresh, []);

  return (
    <div>
      <PageHeader
        eyebrow="Recruiter workflow"
        title="Job pipelines"
        description="Every open role, its AI matching criteria, and how many candidates are in flight."
        actions={
          <button className="btn-primary" onClick={() => setShowCreate(true)}>
            <Plus size={15} /> New job
          </button>
        }
      />

      <div className="grid grid-cols-3 gap-4 px-8 py-6">
        {loading && <p className="col-span-3 py-10 text-center text-sm text-ink-faint">Loading…</p>}
        {!loading && jobs.length === 0 && (
          <div className="card col-span-3 flex flex-col items-center gap-2 py-14 text-center">
            <p className="text-sm font-medium text-ink">No job postings yet</p>
            <p className="text-xs text-ink-faint">Create one to start screening candidates against it.</p>
          </div>
        )}
        {jobs.map((job, i) => (
          <Link
            to={`/app/jobs/${job.id}`}
            key={job.id}
            className="card animate-slide-up p-5 transition-shadow hover:shadow-raised"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <div className="flex items-start justify-between">
              <span className={`badge ${job.status === "open" ? "bg-emerald-soft text-emerald" : "bg-line text-ink-soft"}`}>
                {job.status}
              </span>
              <span className="font-mono text-[11px] text-ink-faint">{job.seniority}</span>
            </div>
            <h3 className="mt-3 font-display text-base font-semibold text-ink">{job.title}</h3>
            <div className="mt-1 flex items-center gap-1 text-xs text-ink-faint">
              <MapPin size={11} /> {job.location || "Not specified"}
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {job.must_have_skills.slice(0, 4).map((s) => (
                <span key={s} className="rounded bg-bg px-1.5 py-0.5 text-[10px] text-ink-soft">
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-1.5 border-t border-line pt-3 text-xs text-ink-soft">
              <Users size={12} /> {job.candidate_count} candidate{job.candidate_count === 1 ? "" : "s"} in pipeline
            </div>
          </Link>
        ))}
      </div>

      {showCreate && (
        <CreateJobModal
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false);
            refresh();
          }}
        />
      )}
    </div>
  );
}
