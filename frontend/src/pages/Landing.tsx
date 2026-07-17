import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Target, ArrowRight, Sparkles, Radar, Bot, GitBranch, BarChart3,
  Check, Star, ChevronDown, Github, Twitter, Linkedin,
} from "lucide-react";
import { useState } from "react";
import ThemeToggle from "../components/ThemeToggle";

const FEATURES = [
  {
    icon: Radar,
    title: "Semantic resume matching",
    description: "Go beyond keyword search. Our matching engine understands context, seniority, and transferable skills — not just string overlap.",
  },
  {
    icon: Bot,
    title: "AI interview generator",
    description: "Get tailored technical, behavioral, and system-design questions generated from each candidate's actual background.",
  },
  {
    icon: GitBranch,
    title: "Visual pipeline workflow",
    description: "Drag-and-drop candidates through every stage — Applied to Hired — with full activity history and team notes.",
  },
  {
    icon: BarChart3,
    title: "Hiring analytics",
    description: "Time-to-hire, funnel conversion, skill distribution, and recruiter performance in one live dashboard.",
  },
];

const PRICING = [
  {
    name: "Starter",
    price: "$0",
    period: "forever",
    description: "For small teams hiring occasionally.",
    features: ["1 active job pipeline", "50 resume screens / mo", "Basic AI matching", "Community support"],
    cta: "Start free",
    highlighted: false,
  },
  {
    name: "Growth",
    price: "$79",
    period: "per seat / mo",
    description: "For recruiting teams scaling fast.",
    features: [
      "Unlimited job pipelines",
      "Unlimited resume screening",
      "AI interview generator",
      "Advanced analytics",
      "Priority support",
    ],
    cta: "Start 14-day trial",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "annual contract",
    description: "For Fortune 500 talent orgs.",
    features: [
      "SSO & SCIM provisioning",
      "Custom AI scoring models",
      "Dedicated success manager",
      "Audit logs & compliance",
      "99.9% uptime SLA",
    ],
    cta: "Talk to sales",
    highlighted: false,
  },
];

const TESTIMONIALS = [
  {
    quote: "We cut time-to-first-interview from 9 days to under 48 hours. The AI matching is scarily accurate.",
    name: "Priyanka Menon",
    role: "Head of Talent, Northwind Labs",
  },
  {
    quote: "The interview question generator alone paid for the platform. Our hiring managers actually use it.",
    name: "Diego Alvarez",
    role: "VP People, Fenwick & Co.",
  },
  {
    quote: "Finally an ATS that doesn't feel like it was built in 2011. Our recruiters actually enjoy using it.",
    name: "Sarah Whitfield",
    role: "Talent Ops Lead, Marlowe Health",
  },
];

const FAQ = [
  {
    q: "How does the AI matching actually work?",
    a: "We combine semantic embedding similarity on job descriptions and resumes with structured skill and experience extraction, then blend them into a weighted match score you can fully customize.",
  },
  {
    q: "Can I import candidates from our current ATS?",
    a: "Yes — CSV import and API-based migration are supported on Growth and Enterprise plans, with a guided onboarding session for larger data sets.",
  },
  {
    q: "Is our hiring data used to train models?",
    a: "No. Your job postings, resumes, and candidate data are never used to train shared models. Data stays isolated to your workspace.",
  },
  {
    q: "Do you offer a free trial?",
    a: "Growth plans include a 14-day free trial with full feature access, no credit card required to start.",
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-line py-5">
      <button onClick={() => setOpen((v) => !v)} className="flex w-full items-center justify-between text-left">
        <span className="font-display text-[15px] font-medium text-ink">{q}</span>
        <ChevronDown size={18} className={`shrink-0 text-ink-faint transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        className="overflow-hidden"
      >
        <p className="pt-3 text-sm leading-relaxed text-ink-soft">{a}</p>
      </motion.div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="relative overflow-x-hidden bg-bg">
      {/* Nav */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <Target size={18} strokeWidth={2.25} />
            </div>
            <span className="font-display text-[15px] font-semibold text-ink">Talent Signal</span>
          </div>
          <nav className="hidden items-center gap-8 md:flex">
            <a href="#features" className="text-sm font-medium text-ink-soft hover:text-ink">Features</a>
            <a href="#pricing" className="text-sm font-medium text-ink-soft hover:text-ink">Pricing</a>
            <a href="#testimonials" className="text-sm font-medium text-ink-soft hover:text-ink">Customers</a>
            <a href="#faq" className="text-sm font-medium text-ink-soft hover:text-ink">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link to="/login" className="btn-ghost">Sign in</Link>
            <Link to="/register" className="btn-primary">
              Start free <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-20 text-center md:pt-28">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] opacity-[0.35] [mask-image:radial-gradient(closest-side,black,transparent)]"
          style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgb(var(--c-line-strong)) 1px, transparent 0)", backgroundSize: "28px 28px" }}
        />
        <div className="pointer-events-none absolute left-1/2 top-10 -z-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-soft shadow-card"
        >
          <Sparkles size={13} className="text-primary" /> Now with Claude-powered interview generation
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05 }}
          className="mx-auto max-w-3xl font-display text-4xl font-semibold leading-[1.1] tracking-tight text-ink md:text-6xl"
        >
          Screen resumes with the precision of your best recruiter —
          <span className="text-gradient"> at 100x the speed.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          className="mx-auto mt-5 max-w-xl text-[15px] leading-relaxed text-ink-soft"
        >
          Talent Signal parses, scores, and ranks every applicant against your job requirements automatically —
          so your team spends time interviewing, not skimming PDFs.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-3"
        >
          <Link to="/register" className="btn-primary px-5 py-2.5 text-[15px] shadow-glow">
            Start screening for free <ArrowRight size={16} />
          </Link>
          <Link to="/app" className="btn-secondary px-5 py-2.5 text-[15px]">
            View live demo
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.28 }}
          className="relative mx-auto mt-16 max-w-5xl"
        >
          <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-popover">
            <div className="flex items-center gap-1.5 border-b border-line bg-bg px-4 py-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber/60" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald/60" />
              <span className="ml-3 font-mono text-[11px] text-ink-faint">app.talentsignal.ai/dashboard</span>
            </div>
            <div className="grid grid-cols-4 gap-4 p-6">
              {[
                { label: "Open Roles", value: "18", accent: "bg-primary-soft text-primary" },
                { label: "Candidates", value: "1,204", accent: "bg-accent-soft text-accent" },
                { label: "Avg Match", value: "76.4%", accent: "bg-amber-soft text-amber" },
                { label: "Hired", value: "42", accent: "bg-emerald-soft text-emerald" },
              ].map((s) => (
                <div key={s.label} className="rounded-xl border border-line p-4 text-left">
                  <div className={`inline-flex rounded-md px-2 py-0.5 text-[10px] font-medium ${s.accent}`}>{s.label}</div>
                  <div className="mt-3 font-mono text-2xl font-semibold text-ink">{s.value}</div>
                </div>
              ))}
              <div className="col-span-4 mt-1 h-40 rounded-xl border border-line bg-gradient-to-b from-primary/5 to-transparent" />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Logos */}
      <section className="border-y border-line bg-surface py-8">
        <div className="mx-auto max-w-7xl px-6">
          <p className="text-center text-xs font-medium uppercase tracking-widest text-ink-faint">
            Trusted by talent teams at fast-growing companies
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-4 opacity-60">
            {["Northwind", "Fenwick & Co.", "Marlowe Health", "Vertex Robotics", "Halcyon", "Ridgeline"].map((n) => (
              <span key={n} className="font-display text-lg font-semibold text-ink-soft">{n}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-xl text-center">
          <div className="eyebrow justify-center">Platform</div>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink md:text-4xl">
            Everything a modern recruiting team needs
          </h2>
          <p className="mt-3 text-sm text-ink-soft">
            Purpose-built for high-volume screening without sacrificing candidate quality.
          </p>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.4, delay: i * 0.06 }}
              className="card p-6 transition-shadow hover:shadow-raised"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <f.icon size={19} strokeWidth={2} />
              </div>
              <h3 className="mt-4 font-display text-base font-semibold text-ink">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="bg-surface py-24">
        <div className="mx-auto max-w-7xl px-6">
          <div className="mx-auto max-w-xl text-center">
            <div className="eyebrow justify-center">Customers</div>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink md:text-4xl">Loved by recruiting teams</h2>
          </div>
          <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="card p-6"
              >
                <div className="flex gap-0.5 text-amber">
                  {Array.from({ length: 5 }).map((_, s) => <Star key={s} size={13} fill="currentColor" />)}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink">"{t.quote}"</p>
                <div className="mt-5 flex items-center gap-2.5 border-t border-line pt-4">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 font-mono text-[11px] font-semibold text-primary">
                    {t.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <div className="text-xs font-medium text-ink">{t.name}</div>
                    <div className="text-[11px] text-ink-faint">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-xl text-center">
          <div className="eyebrow justify-center">Pricing</div>
          <h2 className="mt-2 font-display text-3xl font-semibold text-ink md:text-4xl">Simple, transparent pricing</h2>
          <p className="mt-3 text-sm text-ink-soft">Start free. Scale as your hiring volume grows.</p>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
          {PRICING.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className={`relative rounded-2xl border p-6 ${
                p.highlighted ? "border-primary bg-primary-soft/40 shadow-glow" : "card"
              }`}
            >
              {p.highlighted && (
                <span className="absolute -top-3 left-6 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
                  Most popular
                </span>
              )}
              <h3 className="font-display text-base font-semibold text-ink">{p.name}</h3>
              <p className="mt-1 text-xs text-ink-faint">{p.description}</p>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="font-display text-3xl font-semibold text-ink">{p.price}</span>
                <span className="text-xs text-ink-faint">{p.period}</span>
              </div>
              <ul className="mt-5 space-y-2.5">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-ink-soft">
                    <Check size={15} className="mt-0.5 shrink-0 text-emerald" /> {f}
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className={`mt-6 flex w-full justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  p.highlighted ? "bg-primary text-white hover:bg-primary-hover" : "border border-line-strong text-ink hover:bg-bg"
                }`}
              >
                {p.cta}
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="bg-surface py-24">
        <div className="mx-auto max-w-3xl px-6">
          <div className="text-center">
            <div className="eyebrow justify-center">FAQ</div>
            <h2 className="mt-2 font-display text-3xl font-semibold text-ink md:text-4xl">Frequently asked questions</h2>
          </div>
          <div className="mt-10">
            {FAQ.map((f) => <FaqItem key={f.q} q={f.q} a={f.a} />)}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-6 py-24">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary-hover px-8 py-16 text-center">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10" />
          <h2 className="font-display text-3xl font-semibold text-white md:text-4xl">
            Ready to screen smarter?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/85">
            Join hundreds of talent teams who've cut screening time by 90% with Talent Signal.
          </p>
          <Link
            to="/register"
            className="mx-auto mt-7 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-primary transition-transform hover:scale-[1.02]"
          >
            Start free trial <ArrowRight size={15} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-line px-6 py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 md:flex-row">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white">
              <Target size={15} strokeWidth={2.25} />
            </div>
            <span className="font-display text-sm font-semibold text-ink">Talent Signal</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-ink-faint">
            <span>© {new Date().getFullYear()} Talent Signal, Inc.</span>
            <a href="#" className="hover:text-ink">Privacy</a>
            <a href="#" className="hover:text-ink">Terms</a>
            <a href="#" className="hover:text-ink">Security</a>
          </div>
          <div className="flex items-center gap-3 text-ink-faint">
            <a href="#" className="hover:text-ink"><Twitter size={16} /></a>
            <a href="#" className="hover:text-ink"><Linkedin size={16} /></a>
            <a href="#" className="hover:text-ink"><Github size={16} /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
