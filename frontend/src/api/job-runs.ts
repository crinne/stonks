import { http } from "../lib/http";

export interface JobRun {
  id: number;
  job_name: string;
  status: "success" | "failure";
  details: string | null;
  started_at: string;
  completed_at: string;
}

interface PaginatedJobRunsResponse {
  jobRuns: JobRun[];
  total: number;
}

export async function getJobRuns(
  page: number,
  pageSize: number
): Promise<PaginatedJobRunsResponse> {
  return http.get(`/api/job-runs?page=${page}&pageSize=${pageSize}`);
}
