export function ScoreBadge({ score }: { score: number }) {
  const tier =
    score >= 75 ? { bg: "bg-emerald-soft", text: "text-emerald" } :
    score >= 50 ? { bg: "bg-amber-soft", text: "text-amber" } :
    { bg: "bg-rose-soft", text: "text-rose" };
  return (
    <span className={`badge ${tier.bg} ${tier.text} font-mono tabular-nums`}>
      {Math.round(score)}%
    </span>
  );
}

const STAGE_STYLES: Record<string, string> = {
  applied: "bg-line/60 text-ink-soft",
  screening: "bg-primary-soft text-primary",
  interview: "bg-amber-soft text-amber",
  offer: "bg-accent-soft text-accent",
  hired: "bg-emerald-soft text-emerald",
  rejected: "bg-rose-soft text-rose",
};

export function StagePill({ stage, label }: { stage: string; label: string }) {
  return (
    <span className={`badge ${STAGE_STYLES[stage] || "bg-line text-ink-soft"}`}>
      {label}
    </span>
  );
}

export function SkillTag({ label, variant = "default" }: { label: string; variant?: "default" | "matched" | "missing" }) {
  const styles = {
    default: "bg-bg text-ink-soft border-line",
    matched: "bg-emerald-soft text-emerald border-transparent",
    missing: "bg-rose-soft text-rose border-transparent",
  }[variant];
  return (
    <span className={`badge border ${styles}`}>
      {label}
    </span>
  );
}
