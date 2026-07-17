/** @type {import('tailwindcss').Config} */
function withOpacity(varName) {
  return ({ opacityValue }) =>
    opacityValue !== undefined
      ? `rgb(var(${varName}) / ${opacityValue})`
      : `rgb(var(${varName}))`;
}

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: withOpacity("--c-bg"),
        surface: withOpacity("--c-surface"),
        "surface-raised": withOpacity("--c-surface-raised"),
        ink: withOpacity("--c-ink"),
        "ink-soft": withOpacity("--c-ink-soft"),
        "ink-faint": withOpacity("--c-ink-faint"),
        line: withOpacity("--c-line"),
        "line-strong": withOpacity("--c-line-strong"),
        primary: {
          DEFAULT: withOpacity("--c-primary"),
          soft: withOpacity("--c-primary-soft"),
          hover: withOpacity("--c-primary-hover"),
        },
        accent: {
          DEFAULT: withOpacity("--c-accent"),
          soft: withOpacity("--c-accent-soft"),
        },
        amber: {
          DEFAULT: withOpacity("--c-amber"),
          soft: withOpacity("--c-amber-soft"),
        },
        rose: {
          DEFAULT: withOpacity("--c-rose"),
          soft: withOpacity("--c-rose-soft"),
        },
        emerald: {
          DEFAULT: withOpacity("--c-emerald"),
          soft: withOpacity("--c-emerald-soft"),
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgb(var(--c-shadow) / 0.04), 0 1px 12px rgb(var(--c-shadow) / 0.04)",
        raised: "0 4px 24px rgb(var(--c-shadow) / 0.10)",
        popover: "0 8px 32px rgb(var(--c-shadow) / 0.18)",
        glow: "0 0 0 1px rgb(var(--c-primary) / 0.15), 0 8px 30px rgb(var(--c-primary) / 0.20)",
      },
      backgroundImage: {
        "grid-fade": "radial-gradient(circle at 1px 1px, rgb(var(--c-line-strong)) 1px, transparent 0)",
      },
      keyframes: {
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
        "count-up": {
          "0%": { opacity: 0, transform: "translateY(4px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: 0 },
          "100%": { opacity: 1 },
        },
        "slide-up": {
          "0%": { opacity: 0, transform: "translateY(8px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        "slide-in-right": {
          "0%": { opacity: 0, transform: "translateX(16px)" },
          "100%": { opacity: 1, transform: "translateX(0)" },
        },
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgb(var(--c-primary) / 0.35)" },
          "100%": { boxShadow: "0 0 0 8px rgb(var(--c-primary) / 0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        scanline: "scanline 1.6s ease-in-out infinite",
        "count-up": "count-up 0.4s ease-out backwards",
        "fade-in": "fade-in 0.3s ease-out",
        "slide-up": "slide-up 0.35s ease-out backwards",
        "slide-in-right": "slide-in-right 0.3s ease-out",
        "pulse-ring": "pulse-ring 1.5s ease-out infinite",
        float: "float 4s ease-in-out infinite",
        shimmer: "shimmer 1.8s linear infinite",
        marquee: "marquee 28s linear infinite",
      },
    },
  },
  plugins: [],
};
