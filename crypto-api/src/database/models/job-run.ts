export interface JobRun {
    id: number;
    job_name: string;
    status: 'success' | 'failure';
    details: string | null;
    started_at: Date;
    completed_at: Date;
}
