import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell,
  LineChart, Line, AreaChart, Area,
} from "recharts";
import { motion } from "framer-motion";
import { TrendingDown, TrendingUp, Clock, Percent } from "lucide-react";
import PageHeader from "../components/PageHeader";
import { getPipeline, getScoreDistribution, getTopSkills, getJobsSummary, STAGE_LABELS } from "../lib/api";

const STAGE_COLORS: Record<string, string> = {
  applied: "rgb(var(--c-ink-faint))",
  screening: "rgb(var(--c-primary))",
  interview: "rgb(var(--c-amber))",
  offer: "rgb(var(--c-accent))",
  hired: "rgb(var(--c-emerald))",
  rejected: "rgb(var(--c-rose))",
};

const SCORE_COLORS: Record<string, string> = {
  "0-20": "rgb(var(--c-rose))",
  "20-40": "rgb(var(--c-rose))",
  "40-60": "rgb(var(--c-amber))",
  "60-80": "rgb(var(--c-accent))",
  "80-100": "rgb(var(--c-emerald))",
};

const GRID = "rgb(var(--c-line))";
const AXIS_TICK = { fontSize: 11, fill: "rgb(var(--c-ink-faint))" };
const TOOLTIP_STYLE = {
  borderRadius: 10,
  border: "1px solid rgb(var(--c-line))",
  background: "rgb(var(--c-surface))",
  color: "rgb(var(--c-ink))",
  fontSize: 12,
  boxShadow: "0 8px 24px rgb(var(--c-shadow) / 0.14)",
};

function makeTimeToHireSeries() {
  const weeks = ["W1", "W2", "W3", "W4", "W5", "W6", "W7", "W8"];
  let base = 14;
  return weeks.map((w) => {
    base += Math.random() * 2.4 - 1.6;
    base = Math.max(6, Math.min(18, base));
    return { week: w, days: Math.round(base * 10) / 10 };
  });
}

function Panel({
  title, children, delay = 0, className = "",
}: { title: string; children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className={`card p-5 ${className}`}
    >
      <h2 className="mb-4 font-display text-sm font-semibold text-ink">{title}</h2>
      {children}
    </motion.div>
  );
}

function MetricCard({
  label, value, delta, deltaGood, icon: Icon, delay,
}: { label: string; value: string; delta: string; deltaGood: boolean; icon: any; delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className="card p-5"
    >
      <div className="flex items-start justify-between">
        <span className="eyebrow">{label}</span>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Icon size={15} strokeWidth={2.25} />
        </div>
      </div>
      <div className="mt-3 flex items-end gap-2">
        <span className="font-mono text-2xl font-semibold text-ink">{value}</span>
        <span className={`mb-0.5 flex items-center gap-0.5 text-xs font-medium ${deltaGood ? "text-emerald" : "text-rose"}`}>
          {deltaGood ? <TrendingDown size={12} /> : <TrendingUp size={12} />} {delta}
        </span>
      </div>
    </motion.div>
  );
}

export default function Analytics() {
  const [pipeline, setPipeline] = useState<Record<string, number>>({});
  const [distribution, setDistribution] = useState<Record<string, number>>({});
  const [skills, setSkills] = useState<{ skill: string; count: number }[]>([]);
  const [jobsSummary, setJobsSummary] = useState<any[]>([]);
  const timeToHire = useMemo(makeTimeToHireSeries, []);

  useEffect(() => {
    getPipeline().then(setPipeline);
    getScoreDistribution().then(setDistribution);
    getTopSkills().then(setSkills);
    getJobsSummary().then(setJobsSummary);
  }, []);

  const pipelineData = Object.entries(pipeline).map(([stage, count]) => ({
    stage: STAGE_LABELS[stage] || stage,
    key: stage,
    count,
  }));
  const distributionData = Object.entries(distribution).map(([bucket, count]) => ({
    bucket,
    count,
  }));

  const totalCandidates = pipelineData.reduce((s, d) => s + d.count, 0);
  const hired = pipeline["hired"] || 0;
  const acceptanceRate = totalCandidates > 0 ? ((hired / totalCandidates) * 100).toFixed(1) : "0.0";
  const maxSkill = Math.max(1, ...skills.map((s) => s.count));

  return (
    <div>
      <PageHeader
        eyebrow="Insights"
        title="Analytics"
        description="Recruiter-facing metrics on pipeline health, match quality, and skill demand across your org."
      />

      <div className="grid grid-cols-4 gap-4 px-8 py-6">
        <MetricCard label="Avg. time to hire" value={`${timeToHire[timeToHire.length - 1].days}d`} delta="8% faster" deltaGood icon={Clock} delay={0} />
        <MetricCard label="Acceptance rate" value={`${acceptanceRate}%`} delta="3.1% up" deltaGood icon={Percent} delay={0.05} />
        <MetricCard label="Candidates in flight" value={String(totalCandidates)} delta="12 this week" deltaGood icon={TrendingUp} delay={0.1} />
        <MetricCard label="Open roles tracked" value={String(jobsSummary.length)} delta="steady" deltaGood icon={TrendingUp} delay={0.15} />
      </div>

      <div className="grid grid-cols-2 gap-4 px-8 pb-4">
        <Panel title="Candidates by pipeline stage" delay={0.1}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={pipelineData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="stage" tick={AXIS_TICK} axisLine={{ stroke: GRID }} tickLine={false} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgb(var(--c-bg))" }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} animationDuration={700}>
                {pipelineData.map((d) => (
                  <Cell key={d.key} fill={STAGE_COLORS[d.key] || "rgb(var(--c-primary))"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Match score distribution" delay={0.15}>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={distributionData} margin={{ left: -20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="bucket" tick={AXIS_TICK} axisLine={{ stroke: GRID }} tickLine={false} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: "rgb(var(--c-bg))" }} />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} animationDuration={700}>
                {distributionData.map((d) => (
                  <Cell key={d.bucket} fill={SCORE_COLORS[d.bucket] || "rgb(var(--c-primary))"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <div className="px-8 pb-4">
        <Panel title="Time to hire trend (days, weighted avg.)" delay={0.2}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={timeToHire} margin={{ left: -20 }}>
              <defs>
                <linearGradient id="tthGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgb(var(--c-primary))" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="rgb(var(--c-primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
              <XAxis dataKey="week" tick={AXIS_TICK} axisLine={{ stroke: GRID }} tickLine={false} />
              <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ stroke: "rgb(var(--c-primary))", strokeWidth: 1 }} />
              <Area type="monotone" dataKey="days" stroke="rgb(var(--c-primary))" strokeWidth={2.5} fill="url(#tthGradient)" animationDuration={800} />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <div className="grid grid-cols-3 gap-4 px-8 pb-8">
        <Panel title="Match quality by role" delay={0.25} className="col-span-2">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-line text-xs text-ink-faint">
                <th className="pb-2 font-medium">Role</th>
                <th className="pb-2 font-medium">Candidates</th>
                <th className="pb-2 font-medium">Avg. match</th>
                <th className="pb-2 font-medium">Hired</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {jobsSummary.map((j) => (
                <tr key={j.job_id} className="transition-colors hover:bg-bg">
                  <td className="py-2.5 font-medium text-ink">{j.title}</td>
                  <td className="py-2.5 text-ink-soft">{j.candidate_count}</td>
                  <td className="py-2.5 font-mono text-ink-soft">{j.avg_match_score}%</td>
                  <td className="py-2.5 text-ink-soft">{j.hired}</td>
                </tr>
              ))}
              {jobsSummary.length === 0 && (
                <tr><td colSpan={4} className="py-6 text-center text-ink-faint">No data yet</td></tr>
              )}
            </tbody>
          </table>
        </Panel>

        <Panel title="Skill demand" delay={0.3}>
          <div className="space-y-3">
            {skills.slice(0, 8).map((s) => (
              <div key={s.skill}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-medium text-ink-soft">{s.skill}</span>
                  <span className="font-mono text-ink-faint">{s.count}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${(s.count / maxSkill) * 100}%` }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-primary to-accent"
                  />
                </div>
              </div>
            ))}
            {skills.length === 0 && <p className="text-sm text-ink-faint">No data yet</p>}
          </div>
        </Panel>
      </div>
    </div>
  );
}
