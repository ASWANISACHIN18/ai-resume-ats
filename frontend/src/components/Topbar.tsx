import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, ChevronDown, LogOut, Settings, UserCircle2, Building2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import ThemeToggle from "./ThemeToggle";
import NotificationsPanel from "./NotificationsPanel";
import { Job, listJobs } from "../lib/api";

export default function Topbar() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Job[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [jobs, setJobs] = useState<Job[]>([]);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    listJobs().then(setJobs).catch(() => {});
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const q = query.toLowerCase();
    setResults(
      jobs
        .filter(
          (j) =>
            j.title.toLowerCase().includes(q) ||
            (j.department || "").toLowerCase().includes(q) ||
            (j.location || "").toLowerCase().includes(q)
        )
        .slice(0, 6)
    );
  }, [query, jobs]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) setProfileOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-line bg-surface/80 px-6 backdrop-blur-md">
      <div className="relative flex-1 max-w-md" ref={searchRef}>
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setSearchOpen(true)}
          placeholder="Search jobs, candidates, skills…"
          className="w-full rounded-lg border border-line bg-bg py-1.5 pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint focus:border-primary focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/15"
        />
        <AnimatePresence>
          {searchOpen && query.trim() && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.15 }}
              className="absolute left-0 top-11 z-40 w-full overflow-hidden rounded-xl border border-line bg-surface shadow-popover"
            >
              {results.length === 0 ? (
                <div className="px-4 py-6 text-center text-xs text-ink-faint">No matching job pipelines</div>
              ) : (
                <div className="divide-y divide-line">
                  {results.map((j) => (
                    <button
                      key={j.id}
                      onClick={() => {
                        navigate(`/app/jobs/${j.id}`);
                        setQuery("");
                        setSearchOpen(false);
                      }}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left transition-colors hover:bg-bg"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-ink">{j.title}</div>
                        <div className="text-xs text-ink-faint">
                          {j.department} · {j.location}
                        </div>
                      </div>
                      <span className="badge shrink-0 bg-bg text-ink-soft">
                        {j.candidate_count} cand.
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-1">
        <ThemeToggle />
        <NotificationsPanel />

        <div className="relative ml-1" ref={profileRef}>
          <button
            onClick={() => setProfileOpen((v) => !v)}
            className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 transition-colors hover:bg-bg"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 font-mono text-[11px] font-semibold text-primary">
              RK
            </div>
            <ChevronDown size={13} className="text-ink-faint" />
          </button>
          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-11 z-40 w-56 overflow-hidden rounded-xl border border-line bg-surface shadow-popover"
              >
                <div className="border-b border-line px-4 py-3">
                  <div className="text-sm font-medium text-ink">Riya Kapoor</div>
                  <div className="text-xs text-ink-faint">riya@acmecorp.com</div>
                </div>
                <div className="p-1.5">
                  <Link
                    to="/app/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-bg hover:text-ink"
                  >
                    <UserCircle2 size={15} /> Your profile
                  </Link>
                  <Link
                    to="/app/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-bg hover:text-ink"
                  >
                    <Building2 size={15} /> Organization
                  </Link>
                  <Link
                    to="/app/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft transition-colors hover:bg-bg hover:text-ink"
                  >
                    <Settings size={15} /> Settings
                  </Link>
                </div>
                <div className="border-t border-line p-1.5">
                  <Link
                    to="/"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-rose transition-colors hover:bg-rose-soft"
                  >
                    <LogOut size={15} /> Sign out
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
