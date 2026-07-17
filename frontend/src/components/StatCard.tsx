import { useEffect, useState } from "react";
import { LucideIcon } from "lucide-react";

function useCountUp(target: number, duration = 700) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf: number;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

export default function StatCard({
  label,
  value,
  suffix = "",
  icon: Icon,
  accent = "primary",
  decimals = 0,
  delay = 0,
}: {
  label: string;
  value: number;
  suffix?: string;
  icon: LucideIcon;
  accent?: "primary" | "accent" | "amber" | "emerald";
  decimals?: number;
  delay?: number;
}) {
  const animated = useCountUp(value);
  const accentMap = {
    primary: "bg-primary-soft text-primary",
    accent: "bg-accent-soft text-accent",
    amber: "bg-amber-soft text-amber",
    emerald: "bg-emerald-soft text-emerald",
  };

  return (
    <div
      className="card animate-slide-up p-5"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <span className="eyebrow">{label}</span>
        <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${accentMap[accent]}`}>
          <Icon size={16} strokeWidth={2.25} />
        </div>
      </div>
      <div className="mt-3 font-mono text-3xl font-semibold tabular-nums text-ink">
        {animated.toFixed(decimals)}
        {suffix}
      </div>
    </div>
  );
}
