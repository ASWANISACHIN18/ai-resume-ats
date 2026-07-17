import { useEffect, useRef, useState } from "react";
import { Bell, Sparkles, UserPlus, CalendarCheck2, TrendingUp, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";

type Notification = {
  id: string;
  icon: typeof Bell;
  iconClass: string;
  title: string;
  description: string;
  time: string;
  href?: string;
  unread: boolean;
};

const SEED_NOTIFICATIONS: Notification[] = [
  {
    id: "n1",
    icon: Sparkles,
    iconClass: "bg-primary-soft text-primary",
    title: "AI scored 4 new resumes",
    description: "Senior Backend Engineer pipeline — avg match 78%",
    time: "3m ago",
    href: "/app/jobs",
    unread: true,
  },
  {
    id: "n2",
    icon: UserPlus,
    iconClass: "bg-emerald-soft text-emerald",
    title: "Maya Chen moved to Offer",
    description: "Product Designer · recommended by AI screening",
    time: "22m ago",
    unread: true,
  },
  {
    id: "n3",
    icon: CalendarCheck2,
    iconClass: "bg-amber-soft text-amber",
    title: "Interview scheduled",
    description: "Technical round with Daniel Ruiz tomorrow, 2:00 PM",
    time: "1h ago",
    unread: true,
  },
  {
    id: "n4",
    icon: TrendingUp,
    iconClass: "bg-accent-soft text-accent",
    title: "Weekly hiring digest is ready",
    description: "Time-to-hire down 12% across all open roles",
    time: "Yesterday",
    href: "/app/analytics",
    unread: false,
  },
];

export default function NotificationsPanel() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState(SEED_NOTIFICATIONS);
  const ref = useRef<HTMLDivElement>(null);

  const unreadCount = items.filter((i) => i.unread).length;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const markAllRead = () => setItems((prev) => prev.map((i) => ({ ...i, unread: false })));

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Notifications"
        className="relative flex h-8 w-8 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-bg hover:text-ink"
      >
        <Bell size={16} strokeWidth={2} />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-rose" />
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-11 z-40 w-80 overflow-hidden rounded-xl border border-line bg-surface shadow-popover"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <span className="font-display text-sm font-semibold text-ink">Notifications</span>
              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                >
                  <Check size={11} /> Mark all read
                </button>
              )}
            </div>
            <div className="max-h-80 divide-y divide-line overflow-y-auto scrollbar-thin">
              {items.map((n) => {
                const Body = (
                  <div
                    key={n.id}
                    className="flex gap-3 px-4 py-3 transition-colors hover:bg-bg"
                  >
                    <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${n.iconClass}`}>
                      <n.icon size={14} strokeWidth={2.25} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-[13px] font-medium text-ink">{n.title}</span>
                        {n.unread && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />}
                      </div>
                      <p className="mt-0.5 truncate text-[12px] text-ink-faint">{n.description}</p>
                      <p className="mt-1 font-mono text-[10px] text-ink-faint">{n.time}</p>
                    </div>
                  </div>
                );
                return n.href ? (
                  <Link to={n.href} key={n.id} onClick={() => setOpen(false)}>
                    {Body}
                  </Link>
                ) : (
                  Body
                );
              })}
            </div>
            <div className="border-t border-line px-4 py-2.5 text-center">
              <Link
                to="/app/settings"
                onClick={() => setOpen(false)}
                className="text-[12px] font-medium text-ink-soft hover:text-ink"
              >
                Notification preferences
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
