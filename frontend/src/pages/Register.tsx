import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Target, Mail, Lock, User, Building2, Eye, EyeOff, ArrowRight, Check } from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";

function scorePassword(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 4);
}

const STRENGTH_META = [
  { label: "Very weak", color: "bg-rose" },
  { label: "Weak", color: "bg-rose" },
  { label: "Fair", color: "bg-amber" },
  { label: "Strong", color: "bg-emerald" },
  { label: "Very strong", color: "bg-emerald" },
];

export default function Register() {
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const strength = useMemo(() => scorePassword(password), [password]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Account is created and considered verified immediately — no email/OTP step.
    setTimeout(() => {
      setLoading(false);
      navigate("/app");
    }, 700);
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-bg lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-accent to-primary lg:flex lg:flex-col lg:justify-center lg:px-16">
        <div className="pointer-events-none absolute -left-24 -top-16 h-96 w-96 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-32 -right-16 h-96 w-96 rounded-full bg-white/10" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="relative z-10 max-w-md">
          <h2 className="font-display text-3xl font-semibold leading-snug text-white">
            Screen 10x more candidates without hiring 10x more recruiters.
          </h2>
          <div className="mt-8 space-y-3">
            {[
              "AI resume parsing & semantic scoring",
              "Drag-and-drop pipeline management",
              "Tailored AI interview kits",
              "Real-time hiring analytics",
            ].map((f) => (
              <div key={f} className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 backdrop-blur-sm">
                <Check size={16} className="shrink-0 text-white" />
                <span className="text-sm text-white/90">{f}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="flex flex-col px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <Target size={18} strokeWidth={2.25} />
            </div>
            <span className="font-display text-[15px] font-semibold text-ink">Talent Signal</span>
          </Link>
          <ThemeToggle />
        </div>

        <div className="flex flex-1 items-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="mx-auto w-full max-w-sm py-10"
          >
            <h1 className="font-display text-2xl font-semibold text-ink">Create your workspace</h1>
            <p className="mt-1.5 text-sm text-ink-soft">Free 14-day trial. No credit card required.</p>

            <form onSubmit={submit} className="mt-6 space-y-4">
              <div>
                <label className="eyebrow mb-1.5 block">Full name</label>
                <div className="relative">
                  <User size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Riya Kapoor" className="input pl-9" />
                </div>
              </div>
              <div>
                <label className="eyebrow mb-1.5 block">Company</label>
                <div className="relative">
                  <Building2 size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input required value={company} onChange={(e) => setCompany(e.target.value)} placeholder="Acme Corp" className="input pl-9" />
                </div>
              </div>
              <div>
                <label className="eyebrow mb-1.5 block">Work email</label>
                <div className="relative">
                  <Mail size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="riya@acmecorp.com" className="input pl-9" />
                </div>
              </div>
              <div>
                <label className="eyebrow mb-1.5 block">Password</label>
                <div className="relative">
                  <Lock size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="input pl-9 pr-9"
                  />
                  <button type="button" onClick={() => setShowPassword((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-faint hover:text-ink">
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {password && (
                  <div className="mt-2">
                    <div className="flex gap-1">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < strength ? STRENGTH_META[strength].color : "bg-line"}`} />
                      ))}
                    </div>
                    <p className="mt-1 text-[11px] text-ink-faint">{STRENGTH_META[strength].label}</p>
                  </div>
                )}
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 text-[15px]">
                {loading ? "Creating account…" : "Create account"} {!loading && <ArrowRight size={15} />}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-ink-soft">
              Already have an account?{" "}
              <Link to="/login" className="font-medium text-primary hover:underline">Sign in</Link>
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
