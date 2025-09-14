import knex from "@/database/connection";
import type { LatestPrice, Price } from "../models/price";


export const insertPrices = async (pricesToInsert: Partial<Price>[]): Promise<number> => {
  const result = await knex('prices').insert(pricesToInsert).returning('id');
  return result.length;
}

export const getLatestPricesForAllTokens = async (): Promise<LatestPrice[]> => {
  const latestPrices = await knex('prices as p')
    .join('tokens as t', 'p.token_id', 't.id')
    .distinctOn('t.symbol')
    .select('t.symbol', 'p.price_usd as price')
    .orderBy('t.symbol', 'asc')
    .orderBy('p.timestamp', 'desc');

  return latestPrices;
}