import knex from '@/database/connection';
import type { JobRun } from '@/database/models/job-run';
import logger from '@/utils/logger';


export const createJobRun = async (payload: Partial<JobRun>): Promise<void> => {
  try {
    await knex('job_runs').insert(payload);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error(`JobService failed to log job run for "${payload.job_name}": ${errorMessage}`);
  }
}
