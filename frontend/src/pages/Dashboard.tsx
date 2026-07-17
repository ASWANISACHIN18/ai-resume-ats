import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Briefcase, Users, Gauge, UserCheck, ArrowUpRight, Sparkles,
  CalendarClock, Video, ThumbsUp, AlertTriangle,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { getOverview, getTopSkills, listJobs, Job } from "../lib/api";

const RECOMMENDATIONS = [
  {
    icon: ThumbsUp,
    tone: "bg-emerald-soft text-emerald",
    title: "3 candidates ready for interview",
    detail: "Scoring above 80% in Senior Backend Engineer with no scheduling conflicts.",
  },
  {
    icon: AlertTriangle,
    tone: "bg-amber-soft text-amber",
    title: "Product Designer pipeline is thin",
    detail: "Only 4 candidates in the last 2 weeks — consider widening sourcing channels.",
  },
  {
    icon: Sparkles,
    tone: "bg-primary-soft text-primary",
    title: "Kubernetes is your top missing skill",
    detail: "62% of backend applicants lack it — consider softening the must-have list.",
  },
];

const UPCOMING_INTERVIEWS = [
  { name: "Daniel Ruiz", role: "Senior Backend Engineer", time: "Today, 2:00 PM", type: "Technical" },
  { name: "Jordan Lee", role: "Product Designer", time: "Today, 4:30 PM", type: "Portfolio review" },
  { name: "Amara Okafor", role: "Staff Frontend Engineer", time: "Tomorrow, 10:00 AM", type: "System design" },
];

export default function Dashboard() {
  const [overview, setOverview] = useState<any>(null);
  const [skills, setSkills] = useState<{ skill: string; count: number }[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);

  useEffect(() => {
    getOverview().then(setOverview);
    getTopSkills().then(setSkills);
    listJobs().then((j) => setJobs(j.slice(0, 5)));
  }, []);

  const maxCount = Math.max(1, ...skills.map((s) => s.count));

  return (
    <div>
      <PageHeader
        eyebrow="Overview"
        title="Good to see you back"
        description="Here's how the AI screening pipeline is performing across all open roles."
        actions={
          <Link to="/app/jobs" className="btn-primary">
            <Briefcase size={15} /> View job pipelines
          </Link>
        }
      />

      <div className="grid grid-cols-4 gap-4 px-8 py-6">
        <StatCard label="Open Roles" value={overview?.open_jobs ?? 0} icon={Briefcase} accent="primary" delay={0} />
        <StatCard label="Total Candidates" value={overview?.total_candidates ?? 0} icon={Users} accent="accent" delay={60} />
        <StatCard label="Avg. Match Score" value={overview?.avg_match_score ?? 0} suffix="%" icon={Gauge} accent="amber" delay={120} decimals={1} />
        <StatCard label="Hired" value={overview?.hired ?? 0} icon={UserCheck} accent="emerald" delay={180} />
      </div>

      <div className="grid grid-cols-3 gap-4 px-8 pb-8">
        <div className="card col-span-2 p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-ink">Recent job pipelines</h2>
            <Link to="/app/jobs" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
              View all <ArrowUpRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-line">
            {jobs.length === 0 && <p className="py-6 text-center text-sm text-ink-faint">No jobs yet.</p>}
            {jobs.map((job) => (
              <Link
                to={`/app/jobs/${job.id}`}
                key={job.id}
                className="flex items-center justify-between gap-3 py-3 transition-colors hover:bg-bg -mx-2 px-2 rounded-lg"
              >
                <div className="min-w-0">
                  <div className="truncate text-sm font-medium text-ink">{job.title}</div>
                  <div className="text-xs text-ink-faint">
                    {job.department} · {job.location} · {job.seniority}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="badge bg-bg text-ink-soft">
                    {job.candidate_count} candidate{job.candidate_count === 1 ? "" : "s"}
                  </span>
                  <span className={`badge ${job.status === "open" ? "bg-emerald-soft text-emerald" : "bg-line text-ink-soft"}`}>
                    {job.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles size={15} className="text-primary" />
            <h2 className="font-display text-sm font-semibold text-ink">Top skills detected</h2>
          </div>
          <div className="space-y-3">
            {skills.length === 0 && <p className="text-sm text-ink-faint">Upload resumes to see signal here.</p>}
            {skills.slice(0, 8).map((s) => (
              <div key={s.skill}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-ink">{s.skill}</span>
                  <span className="font-mono text-ink-faint">{s.count}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg">
                  <div
                    className="h-full rounded-full bg-primary/80"
                    style={{ width: `${(s.count / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 px-8 pb-8">
        <div className="card p-5">
          <div className="mb-4 flex items-center gap-2">
            <Sparkles size={15} className="text-primary" />
            <h2 className="font-display text-sm font-semibold text-ink">AI recommendations</h2>
          </div>
          <div className="space-y-3">
            {RECOMMENDATIONS.map((r, i) => (
              <motion.div
                key={r.title}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: i * 0.08 }}
                className="flex gap-3 rounded-lg border border-line p-3"
              >
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${r.tone}`}>
                  <r.icon size={15} strokeWidth={2.25} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-ink">{r.title}</div>
                  <div className="mt-0.5 text-xs text-ink-faint">{r.detail}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center gap-2">
            <CalendarClock size={15} className="text-primary" />
            <h2 className="font-display text-sm font-semibold text-ink">Upcoming interviews</h2>
          </div>
          <div className="divide-y divide-line">
            {UPCOMING_INTERVIEWS.map((iv, i) => (
              <motion.div
                key={iv.name}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: i * 0.08 }}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-[11px] font-semibold text-primary">
                    {iv.name.split(" ").map((p) => p[0]).join("")}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium text-ink">{iv.name}</div>
                    <div className="truncate text-xs text-ink-faint">{iv.role} · {iv.type}</div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5 text-xs text-ink-soft">
                  <Video size={12} /> {iv.time}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
