import type { Knex } from "knex";
import logger from "@/utils/logger";

export async function seed(knex: Knex): Promise<void> {
    await knex("tokens").del();

    const tokensToInsert = [
        { symbol: "BTC", name: "Bitcoin" },
        { symbol: "ETH", name: "Ethereum" },
        { symbol: "TON", name: "Toncoin" },
        { symbol: "USDT", name: "Tether USDt" },
        { symbol: "SOL", name: "Solana" },
    ];

    await knex("tokens").insert(tokensToInsert);
    logger.info(`Seed Successfully seeded ${tokensToInsert.length} tokens.`);
};
