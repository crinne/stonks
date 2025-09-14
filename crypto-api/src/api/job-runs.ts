import type { Context } from "hono";
import { getJobRuns } from "@/database/queries/job-runs";
import { validate } from "@/validation/zod";
import { jobRunQuerySchema } from "./schemas";
import { BadRequestError } from "@/errors";


export const getJobRunsHandler = async (c: Context) => {
    const { page, pageSize } = validate(c.req.query(), jobRunQuerySchema);
    const providers = await getJobRuns(page,  pageSize);
    return c.json(providers);
}
