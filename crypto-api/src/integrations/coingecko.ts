import logger from "@/utils/logger";
import type { PriceProvider, PriceData, FetchFn } from './types';
import z from "zod";
import { validate } from "@/validation/zod";
import { RequestValidationError } from "@/errors";

const tokenMap: Record<string, string> = {
  'TON': 'the-open-network',
  'USDT': 'tether',
  'BTC': 'bitcoin',
};

const CoinGeckoApiResponseSchema = z.record(
  z.string(),
  z.object({
    usd: z.number(),
  })
);

export function createCoinGeckoProvider(fetchFn: FetchFn = fetch): PriceProvider {
  return {
    name: 'CoinGecko',


    async fetchPriceBatch(batch: string[], providerTokenMap: Map<string, string>, fetchFn: FetchFn): Promise<PriceData[]> {
      if (!batch || batch.length === 0) {
        return [];
      }

      const url = `https://api.coingecko.com/api/v3/simple/price?ids=${batch.join(',')}&vs_currencies=usd`;

      const response = await fetchFn(url);
      if (!response.ok) {
        throw new Error(`CoinGecko batch fetch failed: ${response.statusText}`);
      }
      const rawData = await response.json();

      let validatedData;
      try {
        validatedData = validate(rawData, CoinGeckoApiResponseSchema);
      } catch (error) {
        if (error instanceof RequestValidationError) {
          logger.error('CoinGecko API response validation failed for batch', {
            error: error.zodError.flatten()
          });
          throw new Error('Failed to parse CoinGecko API response for batch: Invalid data structure.');
        }
        throw error;
      }

      return Object.entries(validatedData).map(([coingeckoId, data]) => {
        const symbol = providerTokenMap.get(coingeckoId);
        if (!symbol) {
          logger.warn(`CoinGecko Received price for an unknown coingeckoId in batch: ${coingeckoId}`);
          return null;
        }
        return {
          symbol: symbol,
          price: data.usd,
        };
      }).filter((p) => p !== null);
    },
  };
}
