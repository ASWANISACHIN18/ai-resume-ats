import axios from "axios";

export const api = axios.create({ baseURL: "/api" });

export type Job = {
  id: string;
  title: string;
  department: string | null;
  location: string | null;
  employment_type: string;
  seniority: string;
  description: string;
  must_have_skills: string[];
  nice_to_have_skills: string[];
  min_experience_years: number;
  status: string;
  created_at: string;
  candidate_count: number;
};

export type Candidate = {
  id: string;
  job_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  resume_filename: string | null;
  parsed_skills: string[];
  parsed_education: string[];
  parsed_experience_years: number;
  overall_match_score: number;
  skill_match_score: number;
  semantic_match_score: number;
  experience_match_score: number;
  matched_skills: string[];
  missing_skills: string[];
  stage: string;
  source: string;
  created_at: string;
  updated_at: string;
};

export type CandidateDetail = Candidate & { resume_text: string };

export type InterviewQuestion = {
  id: string;
  category: string;
  question_text: string;
  rationale: string;
  generated_by: string;
  created_at: string;
};

export type Activity = {
  id: string;
  actor: string;
  action: string;
  note: string;
  created_at: string;
};

export const STAGES = [
  "applied",
  "screening",
  "interview",
  "offer",
  "hired",
  "rejected",
] as const;

export const STAGE_LABELS: Record<string, string> = {
  applied: "Applied",
  screening: "Screening",
  interview: "Interview",
  offer: "Offer",
  hired: "Hired",
  rejected: "Rejected",
};

// Jobs
export const listJobs = () => api.get<Job[]>("/jobs").then((r) => r.data);
export const getJob = (id: string) => api.get<Job>(`/jobs/${id}`).then((r) => r.data);
export const createJob = (payload: Partial<Job>) => api.post<Job>("/jobs", payload).then((r) => r.data);
export const updateJob = (id: string, payload: Partial<Job>) =>
  api.patch<Job>(`/jobs/${id}`, payload).then((r) => r.data);
export const deleteJob = (id: string) => api.delete(`/jobs/${id}`);

// Candidates
export const listCandidates = (params?: { job_id?: string; stage?: string }) =>
  api.get<Candidate[]>("/candidates", { params }).then((r) => r.data);
export const getCandidate = (id: string) =>
  api.get<CandidateDetail>(`/candidates/${id}`).then((r) => r.data);
export const uploadCandidate = (jobId: string, file: File, source: string, onProgress?: (pct: number) => void) => {
  const form = new FormData();
  form.append("job_id", jobId);
  form.append("source", source);
  form.append("file", file);
  return api
    .post<Candidate>("/candidates", form, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) onProgress(Math.round((evt.loaded / evt.total) * 100));
      },
    })
    .then((r) => r.data);
};
export const updateCandidateStage = (id: string, stage: string, note?: string) =>
  api.patch<Candidate>(`/candidates/${id}/stage`, { stage, note }).then((r) => r.data);
export const deleteCandidate = (id: string) => api.delete(`/candidates/${id}`);
export const getActivities = (id: string) =>
  api.get<Activity[]>(`/candidates/${id}/activities`).then((r) => r.data);
export const generateInterviewQuestions = (id: string) =>
  api.post<InterviewQuestion[]>(`/candidates/${id}/interview-questions`).then((r) => r.data);
export const listInterviewQuestions = (id: string) =>
  api.get<InterviewQuestion[]>(`/candidates/${id}/interview-questions`).then((r) => r.data);

// Analytics
export const getOverview = () => api.get("/analytics/overview").then((r) => r.data);
export const getPipeline = (jobId?: string) =>
  api.get("/analytics/pipeline", { params: jobId ? { job_id: jobId } : {} }).then((r) => r.data);
export const getTopSkills = () => api.get("/analytics/skills").then((r) => r.data);
export const getScoreDistribution = () => api.get("/analytics/score-distribution").then((r) => r.data);
export const getJobsSummary = () => api.get("/analytics/jobs-summary").then((r) => r.data);
