import { useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles, X, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const SUGGESTIONS = [
  "Find candidates with strong React experience",
  "Summarize the Senior Backend Engineer pipeline",
  "Which candidates should move to interview?",
  "Draft a rejection note for a candidate",
];

function reply(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes("react")) {
    return "I found **6 candidates** with strong React signal — 4 in the Product Designer pipeline and 2 in Frontend Engineer. Top match: **Maya Chen** at 91% overall fit, with matched skills in React, TypeScript, and Design Systems.";
  }
  if (p.includes("summarize") || p.includes("pipeline")) {
    return "The **Senior Backend Engineer** pipeline has 14 candidates: 5 in Screening, 4 in Interview, 2 at Offer, and 3 already Hired. Average match score is 74%, and the most common missing skill is **Kubernetes**.";
  }
  if (p.includes("interview") || p.includes("move")) {
    return "Based on match scores and skill coverage, I'd recommend advancing **3 candidates** scoring above 80% who haven't had a technical interview yet. Want me to move them to the Interview stage?";
  }
  if (p.includes("reject")) {
    return "Here's a draft: *\"Thank you for taking the time to apply and share your background with us. After careful review, we've decided to move forward with other candidates whose experience more closely matches this role's current needs. We'll keep your profile on file for future openings.\"*";
  }
  return "Got it — I'm a demo AI assistant wired up to your hiring data. In production this would query live candidate and job records to answer questions like this in real time.";
}

export default function AIChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: "Hi Riya 👋 I'm your hiring assistant. Ask me to find candidates, summarize pipelines, or draft interview questions.",
    },
  ]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: Message = { id: crypto.randomUUID(), role: "user", content: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: crypto.randomUUID(), role: "assistant", content: reply(trimmed) },
      ]);
      setTyping(false);
    }, 900 + Math.random() * 500);
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed bottom-24 right-6 z-50 flex h-[520px] w-[380px] flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-popover"
          >
            <div className="flex items-center justify-between border-b border-line bg-gradient-to-r from-primary to-primary-hover px-4 py-3.5">
              <div className="flex items-center gap-2 text-white">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/15">
                  <Bot size={15} />
                </div>
                <div>
                  <div className="text-sm font-semibold leading-none">Hiring Assistant</div>
                  <div className="mt-1 flex items-center gap-1 text-[10px] text-white/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Online
                  </div>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4 scrollbar-thin">
              {messages.map((m) => (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2 ${m.role === "user" ? "flex-row-reverse" : ""}`}
                >
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                      m.role === "user" ? "bg-ink text-white" : "bg-primary-soft text-primary"
                    }`}
                  >
                    {m.role === "user" ? <User size={12} /> : <Sparkles size={12} />}
                  </div>
                  <div
                    className={`max-w-[76%] rounded-xl px-3 py-2 text-[13px] leading-relaxed ${
                      m.role === "user"
                        ? "bg-primary text-white"
                        : "bg-bg text-ink"
                    }`}
                    dangerouslySetInnerHTML={{
                      __html: m.content.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>"),
                    }}
                  />
                </motion.div>
              ))}
              {typing && (
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <Sparkles size={12} />
                  </div>
                  <div className="flex items-center gap-1 rounded-xl bg-bg px-3 py-2.5">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-faint"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                  </div>
                </div>
              )}

              {messages.length === 1 && !typing && (
                <div className="space-y-1.5 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="block w-full rounded-lg border border-line px-3 py-2 text-left text-xs text-ink-soft transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 border-t border-line p-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send(input)}
                placeholder="Ask about candidates, jobs, hiring…"
                className="flex-1 rounded-lg border border-line-strong bg-bg px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
              />
              <button
                onClick={() => send(input)}
                disabled={!input.trim()}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white transition-colors hover:bg-primary-hover disabled:opacity-40"
              >
                <Send size={15} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        onClick={() => setOpen((v) => !v)}
        whileTap={{ scale: 0.92 }}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-hover text-white shadow-glow"
        aria-label="Open AI assistant"
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X size={22} />
            </motion.span>
          ) : (
            <motion.span key="bot" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <Bot size={22} />
            </motion.span>
          )}
        </AnimatePresence>
        {!open && (
          <span className="absolute -right-0.5 -top-0.5 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald" />
          </span>
        )}
      </motion.button>
    </>
  );
}
