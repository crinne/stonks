import { z } from 'zod';
import logger from "@/utils/logger";
import type { PriceProvider, PriceData, FetchFn } from './types';

import { RequestValidationError } from '@/errors';
import { validate } from '@/validation/zod';


const coinMarketCapApiResponseSchema = z.object({
  data: z.record(
    z.string(), 
    z.object({
      symbol: z.string(),
      quote: z.object({
        USD: z.object({
          price: z.number(),
        }),
      }),
    })
  ),
});


export function createCoinMarketCapProvider(fetchFn: FetchFn = fetch): PriceProvider {
  const apiKey = process.env.CMC_PRO_API_KEY;


  return {
    name: 'CoinMarketCap',

    async fetchPriceBatch(
      batch: string[],
      providerTokenMap: Map<string, string>,
      fetchFn: FetchFn
    ): Promise<PriceData[]> {

      if (!apiKey) {
        throw new Error('CoinMarketCap API key is not configured.');
      }
      if (!batch || batch.length === 0) {
        return [];
      }

      const url = `https://pro-api.coinmarketcap.com/v2/cryptocurrency/quotes/latest?id=${batch.join(',')}`;
      logger.info(url)
      const response = await fetchFn(url, {
        headers: {
          'X-CMC_PRO_API_KEY': apiKey,
          'Accept': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error(`CoinMarketCap batch fetch failed: ${response.statusText}`);
      }
      const rawData = await response.json();

      let validatedData;
      try {
        validatedData = validate(rawData, coinMarketCapApiResponseSchema);
      } catch (error) {
        if (error instanceof RequestValidationError) {
          logger.error('CoinMarketCap API response validation failed for batch', {
            error: error.zodError.flatten()
          });
          throw new Error('Failed to parse CoinMarketCap API response for batch: Invalid data structure.');
        }
        throw error;
      }

      return Object.entries(validatedData.data).map(([cmcId, dataObject]) => {
        const symbol = providerTokenMap.get(cmcId);
        if (!symbol) {
          logger.warn(`CoinMarketCap received price for an unknown cmcId in batch: ${cmcId}`);
          return null;
        }
        return {
          symbol: symbol,
          price: dataObject.quote.USD.price,

        };
      }).filter((p) => p !== null);
    },
  };
}
