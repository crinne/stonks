import type { Context } from "hono";
import { getProviders } from "@/database/queries/providers";

export const getProvidersHandler = async (c: Context) => {
    const providers = await getProviders();
    return c.json(providers);
} 
