import type { Context } from "hono";
import { getLatestPricesForAllTokens } from "@/database/queries/prices";

export const getLatestPricesHandler = async (c: Context) => {

    const providers = await getLatestPricesForAllTokens();
    return c.json(providers);
}
