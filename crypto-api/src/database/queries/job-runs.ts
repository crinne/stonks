import knex from "@/database/connection";
import type { JobRun } from "../models/job-run";
import logger from "@/utils/logger";


export const getJobRuns = async (page: number, pageSize: number): Promise<{ total: number, jobRuns: JobRun[] }> => {
    const offset = (page - 1) * pageSize;

    try {
        const [totalResult, jobRuns] = await Promise.all([
            knex('job_runs').count<{ total: string }>('* as total').first(),
            knex('job_runs')
                .select('*')
                .orderBy('completed_at', 'desc')
                .limit(pageSize)
                .offset(offset),
        ]);

        const total = parseInt(totalResult?.total ?? '0', 10);

        return { jobRuns, total };

    } catch (error) {
        logger.error('[JobService] Failed to fetch job runs', { error });
        return { jobRuns: [], total: 0 };
    }
}
