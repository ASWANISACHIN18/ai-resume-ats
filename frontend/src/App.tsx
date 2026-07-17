import { Routes, Route, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  LayoutGrid,
  Briefcase,
  BarChart3,
  Target,
  Radio,
  Settings as SettingsIcon,
} from "lucide-react";
import Dashboard from "./pages/Dashboard";
import Jobs from "./pages/Jobs";
import JobDetail from "./pages/JobDetail";
import CandidateDetail from "./pages/CandidateDetail";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Topbar from "./components/Topbar";
import AIChatWidget from "./components/AIChatWidget";

const NAV_ITEMS = [
  { to: "/app", label: "Dashboard", icon: LayoutGrid, end: true },
  { to: "/app/jobs", label: "Job Pipelines", icon: Briefcase, end: false },
  { to: "/app/analytics", label: "Analytics", icon: BarChart3, end: false },
  { to: "/app/settings", label: "Settings", icon: SettingsIcon, end: false },
];

function AppShell() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-bg">
      <aside className="fixed inset-y-0 left-0 z-30 flex w-60 flex-col border-r border-line bg-surface">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
            <Target size={18} strokeWidth={2.25} />
          </div>
          <div>
            <div className="font-display text-[15px] font-semibold leading-none text-ink">
              Talent Signal
            </div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-faint">
              AI Screening ATS
            </div>
          </div>
        </div>

        <nav className="mt-2 flex flex-col gap-0.5 px-3">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `group flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary-soft text-primary"
                    : "text-ink-soft hover:bg-bg hover:text-ink"
                }`
              }
            >
              <item.icon size={17} strokeWidth={2} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto space-y-3 p-4">
          <div className="card flex items-center gap-2 px-3 py-2.5">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald" />
            </span>
            <div className="flex-1">
              <div className="text-xs font-medium text-ink">Scoring engine live</div>
              <div className="text-[11px] text-ink-faint">Semantic + skill match</div>
            </div>
            <Radio size={14} className="text-ink-faint" />
          </div>
          <div className="flex items-center gap-2 px-1">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 font-mono text-[11px] font-semibold text-primary">
              RK
            </div>
            <div className="text-xs">
              <div className="font-medium text-ink">Recruiter workspace</div>
              <div className="text-ink-faint">Acme Corp</div>
            </div>
          </div>
        </div>
      </aside>

      <div className="ml-60 flex-1">
        <Topbar />
        <main>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Routes location={location}>
                <Route path="/app" element={<Dashboard />} />
                <Route path="/app/jobs" element={<Jobs />} />
                <Route path="/app/jobs/:jobId" element={<JobDetail />} />
                <Route path="/app/candidates/:candidateId" element={<CandidateDetail />} />
                <Route path="/app/analytics" element={<Analytics />} />
                <Route path="/app/settings" element={<Settings />} />
              </Routes>
            </motion.div>
          </AnimatePresence>
        </main>
        <AIChatWidget />
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const isAppRoute = location.pathname.startsWith("/app");

  if (isAppRoute) return <AppShell />;

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="*" element={<Landing />} />
    </Routes>
  );
}
