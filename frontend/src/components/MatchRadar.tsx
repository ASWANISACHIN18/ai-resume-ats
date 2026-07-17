type Props = {
  overall: number;
  semantic: number;
  skills: number;
  experience: number;
  size?: number;
};

function arc(cx: number, cy: number, r: number, pct: number) {
  const circumference = 2 * Math.PI * r;
  const dash = (Math.max(0, Math.min(100, pct)) / 100) * circumference;
  return { strokeDasharray: `${dash} ${circumference - dash}` };
}

function colorFor(pct: number) {
  if (pct >= 75) return "rgb(var(--c-emerald))";
  if (pct >= 50) return "rgb(var(--c-amber))";
  return "rgb(var(--c-rose))";
}

export default function MatchRadar({ overall, semantic, skills, experience, size = 168 }: Props) {
  const cx = size / 2;
  const cy = size / 2;
  const rings = [
    { label: "Semantic fit", value: semantic, r: size * 0.46, color: "rgb(var(--c-primary))" },
    { label: "Skill overlap", value: skills, r: size * 0.36, color: "rgb(var(--c-accent))" },
    { label: "Experience fit", value: experience, r: size * 0.26, color: "rgb(var(--c-amber))" },
  ];

  return (
    <div className="flex items-center gap-5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          {rings.map((ring) => (
            <g key={ring.label}>
              <circle
                cx={cx}
                cy={cy}
                r={ring.r}
                fill="none"
                stroke="rgb(var(--c-line))"
                strokeWidth={7}
              />
              <circle
                cx={cx}
                cy={cy}
                r={ring.r}
                fill="none"
                stroke={ring.color}
                strokeWidth={7}
                strokeLinecap="round"
                style={arc(cx, cy, ring.r, ring.value)}
                className="transition-[stroke-dasharray] duration-700 ease-out"
              />
            </g>
          ))}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className="font-mono text-2xl font-semibold tabular-nums"
            style={{ color: colorFor(overall) }}
          >
            {Math.round(overall)}
          </span>
          <span className="text-[10px] uppercase tracking-wide text-ink-faint">match</span>
        </div>
      </div>
      <div className="space-y-2.5">
        {rings.map((ring) => (
          <div key={ring.label} className="flex items-center gap-2 text-xs">
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: ring.color }}
            />
            <span className="w-24 text-ink-soft">{ring.label}</span>
            <span className="font-mono font-medium text-ink">{Math.round(ring.value)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
