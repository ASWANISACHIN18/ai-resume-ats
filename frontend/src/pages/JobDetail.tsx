import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, UploadCloud, MapPin, Briefcase, Clock } from "lucide-react";
import PageHeader from "../components/PageHeader";
import PipelineBoard from "../components/PipelineBoard";
import UploadResumeModal from "../components/UploadResumeModal";
import { getJob, listCandidates, updateCandidateStage, Job, Candidate } from "../lib/api";

export default function JobDetail() {
  const { jobId } = useParams<{ jobId: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [showUpload, setShowUpload] = useState(false);

  const refresh = () => {
    if (!jobId) return;
    getJob(jobId).then(setJob);
    listCandidates({ job_id: jobId }).then(setCandidates);
  };

  useEffect(refresh, [jobId]);

  const onStageChange = async (candidateId: string, newStage: string) => {
    setCandidates((prev) => prev.map((c) => (c.id === candidateId ? { ...c, stage: newStage } : c)));
    await updateCandidateStage(candidateId, newStage);
  };

  if (!job) return <div className="p-8 text-sm text-ink-faint">Loading…</div>;

  return (
    <div>
      <div className="px-8 pt-6">
        <Link to="/app/jobs" className="flex w-fit items-center gap-1 text-xs font-medium text-ink-faint hover:text-ink">
          <ArrowLeft size={13} /> All job pipelines
        </Link>
      </div>

      <PageHeader
        eyebrow={job.department || "Role"}
        title={job.title}
        description={job.description}
        actions={
          <button className="btn-primary" onClick={() => setShowUpload(true)}>
            <UploadCloud size={15} /> Screen resume
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-4 px-8 py-4 text-xs text-ink-soft">
        <span className="flex items-center gap-1"><MapPin size={12} /> {job.location || "Not specified"}</span>
        <span className="flex items-center gap-1"><Briefcase size={12} /> {job.seniority} · {job.employment_type}</span>
        <span className="flex items-center gap-1"><Clock size={12} /> Min. {job.min_experience_years} yrs experience</span>
      </div>

      <div className="flex flex-wrap gap-2 px-8 pb-4">
        {job.must_have_skills.map((s) => (
          <span key={s} className="badge bg-primary-soft text-primary">{s}</span>
        ))}
        {job.nice_to_have_skills.map((s) => (
          <span key={s} className="badge bg-bg text-ink-soft border border-line">{s}</span>
        ))}
      </div>

      <PipelineBoard candidates={candidates} onStageChange={onStageChange} />

      {showUpload && (
        <UploadResumeModal
          jobId={job.id}
          onClose={() => setShowUpload(false)}
          onUploaded={() => {
            setShowUpload(false);
            refresh();
          }}
        />
      )}
    </div>
  );
}
