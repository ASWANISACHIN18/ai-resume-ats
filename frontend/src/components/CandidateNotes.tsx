import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquarePlus, Tag as TagIcon, X, Send } from "lucide-react";

type Note = { id: string; author: string; text: string; time: string };

const SUGGESTED_TAGS = ["Strong hire", "Culture add", "Referral", "Follow up", "Salary flag", "Visa sponsorship"];

export default function CandidateNotes({ candidateId }: { candidateId: string }) {
  const notesKey = `ts-notes-${candidateId}`;
  const tagsKey = `ts-tags-${candidateId}`;

  const [notes, setNotes] = useState<Note[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    try {
      const storedNotes = localStorage.getItem(notesKey);
      const storedTags = localStorage.getItem(tagsKey);
      setNotes(storedNotes ? JSON.parse(storedNotes) : []);
      setTags(storedTags ? JSON.parse(storedTags) : []);
    } catch {
      setNotes([]);
      setTags([]);
    }
  }, [candidateId]);

  const persistNotes = (next: Note[]) => {
    setNotes(next);
    localStorage.setItem(notesKey, JSON.stringify(next));
  };
  const persistTags = (next: string[]) => {
    setTags(next);
    localStorage.setItem(tagsKey, JSON.stringify(next));
  };

  const addNote = () => {
    if (!draft.trim()) return;
    const note: Note = {
      id: crypto.randomUUID(),
      author: "Riya Kapoor",
      text: draft.trim(),
      time: new Date().toLocaleString([], { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
    };
    persistNotes([note, ...notes]);
    setDraft("");
  };

  const toggleTag = (tag: string) => {
    persistTags(tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag]);
  };

  return (
    <div className="card p-6">
      <div className="mb-4 flex items-center gap-2">
        <TagIcon size={15} className="text-primary" />
        <h2 className="font-display text-sm font-semibold text-ink">Tags</h2>
      </div>
      <div className="mb-6 flex flex-wrap gap-1.5">
        {SUGGESTED_TAGS.map((tag) => {
          const active = tags.includes(tag);
          return (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`badge border transition-colors ${
                active ? "border-transparent bg-primary text-white" : "border-line bg-bg text-ink-soft hover:border-primary/40"
              }`}
            >
              {active && <X size={10} />} {tag}
            </button>
          );
        })}
      </div>

      <div className="mb-4 flex items-center gap-2 border-t border-line pt-5">
        <MessageSquarePlus size={15} className="text-primary" />
        <h2 className="font-display text-sm font-semibold text-ink">Notes & comments</h2>
      </div>

      <div className="mb-4 flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addNote()}
          placeholder="Leave a note for the hiring team…"
          className="input flex-1"
        />
        <button onClick={addNote} disabled={!draft.trim()} className="btn-primary shrink-0 disabled:opacity-40">
          <Send size={14} />
        </button>
      </div>

      <div className="space-y-3">
        <AnimatePresence initial={false}>
          {notes.length === 0 && (
            <p className="py-4 text-center text-xs text-ink-faint">No notes yet — be the first to leave feedback.</p>
          )}
          {notes.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex gap-3 rounded-lg bg-bg p-3"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-[10px] font-semibold text-primary">
                {n.author.split(" ").map((p) => p[0]).join("")}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-xs font-medium text-ink">{n.author}</span>
                  <span className="shrink-0 font-mono text-[10px] text-ink-faint">{n.time}</span>
                </div>
                <p className="mt-0.5 text-sm text-ink-soft">{n.text}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
