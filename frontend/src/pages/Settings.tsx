import { useState } from "react";
import { motion } from "framer-motion";
import {
  Building2, Users, Shield, Palette, Key, CreditCard, ScrollText,
  Plug, Plus, Trash2, Check, Sun, Moon, Monitor,
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import { useTheme } from "../lib/theme";

const TABS = [
  { id: "organization", label: "Organization", icon: Building2 },
  { id: "team", label: "Recruiters", icon: Users },
  { id: "roles", label: "Roles & permissions", icon: Shield },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "api", label: "API keys", icon: Key },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "audit", label: "Audit logs", icon: ScrollText },
  { id: "integrations", label: "Integrations", icon: Plug },
] as const;

type TabId = typeof TABS[number]["id"];

const TEAM = [
  { name: "Riya Kapoor", email: "riya@acmecorp.com", role: "Admin", initials: "RK" },
  { name: "Daniel Ruiz", email: "daniel@acmecorp.com", role: "Recruiter", initials: "DR" },
  { name: "Maya Chen", email: "maya@acmecorp.com", role: "Recruiter", initials: "MC" },
  { name: "Omar Farouk", email: "omar@acmecorp.com", role: "Hiring Manager", initials: "OF" },
];

const INTEGRATIONS = [
  { name: "Slack", desc: "Get pipeline notifications in your team channel", connected: true },
  { name: "Google Calendar", desc: "Sync interview scheduling automatically", connected: true },
  { name: "LinkedIn Talent", desc: "Import candidates directly from LinkedIn", connected: false },
  { name: "Greenhouse", desc: "Two-way sync with your existing ATS", connected: false },
  { name: "Zoom", desc: "Auto-generate video interview links", connected: false },
];

const AUDIT_LOG = [
  { actor: "Riya Kapoor", action: "Changed candidate stage to Offer", target: "Maya Chen", time: "2 hours ago" },
  { actor: "Daniel Ruiz", action: "Created job posting", target: "Staff Product Designer", time: "5 hours ago" },
  { actor: "System", action: "Regenerated interview questions", target: "Jordan Lee", time: "Yesterday, 4:12 PM" },
  { actor: "Omar Farouk", action: "Updated must-have skills", target: "Senior Backend Engineer", time: "Yesterday, 11:03 AM" },
  { actor: "Riya Kapoor", action: "Invited team member", target: "omar@acmecorp.com", time: "2 days ago" },
];

function SectionCard({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="card p-6">
      <h3 className="font-display text-sm font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1 text-xs text-ink-faint">{description}</p>}
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${checked ? "bg-primary" : "bg-line-strong"}`}
    >
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm"
        style={{ left: checked ? 22 : 2 }}
      />
    </button>
  );
}

export default function Settings() {
  const [tab, setTab] = useState<TabId>("organization");
  const { theme, setTheme } = useTheme();
  const [notifPrefs, setNotifPrefs] = useState({ email: true, slack: true, desktop: false });

  return (
    <div>
      <PageHeader eyebrow="Workspace" title="Settings" description="Manage your organization, team, and platform preferences." />

      <div className="grid grid-cols-[220px_1fr] gap-6 px-8 py-6">
        <nav className="flex flex-col gap-0.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                tab === t.id ? "bg-primary-soft text-primary" : "text-ink-soft hover:bg-bg hover:text-ink"
              }`}
            >
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </nav>

        <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="space-y-5">
          {tab === "organization" && (
            <>
              <SectionCard title="Organization profile" description="Basic information about your company.">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="eyebrow mb-1.5 block">Company name</label>
                    <input className="input" defaultValue="Acme Corp" />
                  </div>
                  <div>
                    <label className="eyebrow mb-1.5 block">Industry</label>
                    <input className="input" defaultValue="Software" />
                  </div>
                  <div>
                    <label className="eyebrow mb-1.5 block">Company size</label>
                    <select className="input">
                      <option>1–50</option>
                      <option>51–200</option>
                      <option selected>201–1000</option>
                      <option>1000+</option>
                    </select>
                  </div>
                  <div>
                    <label className="eyebrow mb-1.5 block">Website</label>
                    <input className="input" defaultValue="acmecorp.com" />
                  </div>
                </div>
                <button className="btn-primary mt-5">Save changes</button>
              </SectionCard>
              <SectionCard title="Departments" description="Departments used for job categorization and analytics.">
                <div className="flex flex-wrap gap-2">
                  {["Engineering", "Product", "Design", "Sales", "People", "Finance"].map((d) => (
                    <span key={d} className="badge border border-line bg-bg text-ink-soft">{d}</span>
                  ))}
                  <button className="badge border border-dashed border-line-strong text-ink-faint hover:border-primary hover:text-primary">
                    <Plus size={11} /> Add department
                  </button>
                </div>
              </SectionCard>
            </>
          )}

          {tab === "team" && (
            <SectionCard title="Recruiters & hiring team" description="Manage who has access to your hiring workspace.">
              <div className="mb-4 flex justify-end">
                <button className="btn-primary"><Plus size={14} /> Invite member</button>
              </div>
              <div className="divide-y divide-line rounded-lg border border-line">
                {TEAM.map((m) => (
                  <div key={m.email} className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-semibold text-primary">
                        {m.initials}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-ink">{m.name}</div>
                        <div className="text-xs text-ink-faint">{m.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="badge bg-bg text-ink-soft border border-line">{m.role}</span>
                      <button className="rounded-md p-1.5 text-ink-faint hover:bg-rose-soft hover:text-rose">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {tab === "roles" && (
            <SectionCard title="Roles & permissions" description="Control what each role can view and edit.">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-left text-xs text-ink-faint">
                      <th className="pb-2 font-medium">Permission</th>
                      <th className="pb-2 font-medium">Admin</th>
                      <th className="pb-2 font-medium">Recruiter</th>
                      <th className="pb-2 font-medium">Hiring Manager</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {[
                      { name: "Create job postings", vals: [true, true, false] },
                      { name: "Upload & screen resumes", vals: [true, true, false] },
                      { name: "Move candidates between stages", vals: [true, true, true] },
                      { name: "View analytics", vals: [true, true, true] },
                      { name: "Manage billing", vals: [true, false, false] },
                      { name: "Invite team members", vals: [true, false, false] },
                    ].map((row) => (
                      <tr key={row.name}>
                        <td className="py-2.5 text-ink-soft">{row.name}</td>
                        {row.vals.map((v, i) => (
                          <td key={i} className="py-2.5">
                            {v ? <Check size={15} className="text-emerald" /> : <span className="text-ink-faint">—</span>}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SectionCard>
          )}

          {tab === "appearance" && (
            <SectionCard title="Theme" description="Choose how Talent Signal looks on this device.">
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: "light", label: "Light", icon: Sun },
                  { id: "dark", label: "Dark", icon: Moon },
                  { id: "system", label: "System", icon: Monitor },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      if (opt.id === "system") {
                        setTheme(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
                      } else {
                        setTheme(opt.id as "light" | "dark");
                      }
                    }}
                    className={`flex flex-col items-center gap-2 rounded-xl border p-4 transition-colors ${
                      theme === opt.id ? "border-primary bg-primary-soft" : "border-line hover:bg-bg"
                    }`}
                  >
                    <opt.icon size={18} className={theme === opt.id ? "text-primary" : "text-ink-soft"} />
                    <span className="text-xs font-medium text-ink">{opt.label}</span>
                  </button>
                ))}
              </div>
            </SectionCard>
          )}

          {tab === "api" && (
            <SectionCard title="API keys" description="Use these keys to integrate Talent Signal with your own tools.">
              <div className="space-y-3">
                {[
                  { name: "Production key", key: "ts_live_••••••••••••8f2a", created: "Created Mar 12, 2026" },
                  { name: "Sandbox key", key: "ts_test_••••••••••••c91d", created: "Created Jan 4, 2026" },
                ].map((k) => (
                  <div key={k.name} className="flex items-center justify-between rounded-lg border border-line px-4 py-3">
                    <div>
                      <div className="text-sm font-medium text-ink">{k.name}</div>
                      <div className="mt-0.5 font-mono text-xs text-ink-faint">{k.key}</div>
                      <div className="text-[11px] text-ink-faint">{k.created}</div>
                    </div>
                    <button className="btn-ghost text-rose hover:bg-rose-soft">Revoke</button>
                  </div>
                ))}
              </div>
              <button className="btn-secondary mt-4"><Plus size={14} /> Generate new key</button>
            </SectionCard>
          )}

          {tab === "billing" && (
            <>
              <SectionCard title="Current plan">
                <div className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary-soft px-4 py-3.5">
                  <div>
                    <div className="text-sm font-semibold text-primary">Growth plan</div>
                    <div className="text-xs text-ink-soft">$79 / seat / month · 12 seats</div>
                  </div>
                  <button className="btn-primary">Upgrade plan</button>
                </div>
              </SectionCard>
              <SectionCard title="Payment method">
                <div className="flex items-center justify-between rounded-lg border border-line px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-11 items-center justify-center rounded bg-ink text-[9px] font-bold text-white">VISA</div>
                    <span className="text-sm text-ink">•••• •••• •••• 4242</span>
                  </div>
                  <button className="text-xs font-medium text-primary hover:underline">Update</button>
                </div>
              </SectionCard>
            </>
          )}

          {tab === "audit" && (
            <SectionCard title="Audit logs" description="Track every meaningful change across your workspace.">
              <div className="space-y-4">
                {AUDIT_LOG.map((a, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <div>
                      <div className="text-sm text-ink">
                        <span className="font-medium">{a.actor}</span> — {a.action}{" "}
                        <span className="text-ink-soft">({a.target})</span>
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-ink-faint">{a.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          {tab === "integrations" && (
            <SectionCard title="Integrations" description="Connect Talent Signal to the tools your team already uses.">
              <div className="space-y-3">
                {INTEGRATIONS.map((i) => (
                  <div key={i.name} className="flex items-center justify-between rounded-lg border border-line px-4 py-3">
                    <div>
                      <div className="text-sm font-medium text-ink">{i.name}</div>
                      <div className="text-xs text-ink-faint">{i.desc}</div>
                    </div>
                    <Toggle checked={i.connected} onChange={() => {}} />
                  </div>
                ))}
              </div>
              <div className="mt-5 border-t border-line pt-5">
                <div className="eyebrow mb-3">Notification channels</div>
                <div className="space-y-2.5">
                  {Object.entries(notifPrefs).map(([key, val]) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-sm capitalize text-ink-soft">{key} notifications</span>
                      <Toggle checked={val} onChange={(v) => setNotifPrefs((p) => ({ ...p, [key]: v }))} />
                    </div>
                  ))}
                </div>
              </div>
            </SectionCard>
          )}
        </motion.div>
      </div>
    </div>
  );
}
