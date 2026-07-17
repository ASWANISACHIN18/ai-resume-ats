import { useRef, useState } from "react";
import { X, FileText, UploadCloud, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";
import { uploadCandidate } from "../lib/api";

type Props = {
  jobId: string;
  onClose: () => void;
  onUploaded: () => void;
};

type Phase = "idle" | "uploading" | "parsing" | "done" | "error";

export default function UploadResumeModal({ jobId, onClose, onUploaded }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState("Direct Upload");
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File | null) => {
    if (!f) return;
    const ok = /\.(pdf|docx|txt)$/i.test(f.name);
    if (!ok) {
      setError("Please upload a PDF, DOCX, or TXT resume.");
      return;
    }
    setError("");
    setFile(f);
  };

  const submit = async () => {
    if (!file) return;
    setPhase("uploading");
    setProgress(0);
    try {
      await uploadCandidate(jobId, file, source, (pct) => {
        setProgress(pct);
        if (pct >= 100) setPhase("parsing");
      });
      setPhase("done");
      setTimeout(() => {
        onUploaded();
      }, 900);
    } catch (e: any) {
      setPhase("error");
      setError(e?.response?.data?.detail || "Upload failed. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4 animate-fade-in">
      <div className="w-full max-w-md rounded-2xl bg-surface shadow-popover animate-slide-up">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-primary" />
            <h2 className="font-display text-base font-semibold text-ink">Screen a new resume</h2>
          </div>
          <button onClick={onClose} className="rounded-md p-1 text-ink-faint hover:bg-bg hover:text-ink">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {phase === "idle" || phase === "error" ? (
            <>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOver(false);
                  handleFile(e.dataTransfer.files?.[0] || null);
                }}
                onClick={() => inputRef.current?.click()}
                className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                  dragOver ? "border-primary bg-primary-soft" : "border-line-strong hover:border-primary/50 hover:bg-bg"
                }`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  accept=".pdf,.docx,.txt"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0] || null)}
                />
                {file ? (
                  <>
                    <FileText size={28} className="text-primary" />
                    <div className="text-sm font-medium text-ink">{file.name}</div>
                    <div className="text-xs text-ink-faint">{(file.size / 1024).toFixed(0)} KB — click to replace</div>
                  </>
                ) : (
                  <>
                    <UploadCloud size={28} className="text-ink-faint" />
                    <div className="text-sm font-medium text-ink">Drop a resume, or click to browse</div>
                    <div className="text-xs text-ink-faint">PDF, DOCX, or TXT — up to 8MB</div>
                  </>
                )}
              </div>

              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-rose-soft px-3 py-2 text-xs text-rose">
                  <AlertCircle size={14} /> {error}
                </div>
              )}

              <div>
                <label className="eyebrow mb-1.5 block">Source</label>
                <select
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  className="input"
                >
                  <option>Direct Upload</option>
                  <option>LinkedIn</option>
                  <option>Referral</option>
                  <option>Job Board</option>
                  <option>Career Site</option>
                </select>
              </div>

              <button
                disabled={!file}
                onClick={submit}
                className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Sparkles size={15} /> Parse &amp; score candidate
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-4 py-6">
              <div className="relative flex h-20 w-16 items-center justify-center overflow-hidden rounded-lg border border-line bg-bg">
                <FileText size={26} className="text-ink-faint" />
                {(phase === "uploading" || phase === "parsing") && (
                  <div className="absolute inset-x-0 h-8 bg-gradient-to-b from-transparent via-primary/40 to-transparent animate-scanline" />
                )}
                {phase === "done" && (
                  <div className="absolute inset-0 flex items-center justify-center bg-emerald-soft">
                    <CheckCircle2 size={24} className="text-emerald" />
                  </div>
                )}
              </div>

              <div className="w-full space-y-1.5 text-center">
                <div className="text-sm font-medium text-ink">
                  {phase === "uploading" && "Uploading resume…"}
                  {phase === "parsing" && "Extracting skills & scoring against role…"}
                  {phase === "done" && "Candidate scored and added to pipeline"}
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${phase === "done" ? 100 : phase === "parsing" ? 85 : progress}%` }}
                  />
                </div>
                <div className="font-mono text-[11px] text-ink-faint">
                  {phase === "parsing" && "running semantic match model…"}
                  {phase === "uploading" && `${progress}%`}
                  {phase === "done" && "complete"}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
