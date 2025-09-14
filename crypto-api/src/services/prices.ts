import knex from '@/database/connection';
import type { PriceData } from '../integrations/types';
import logger from '../utils/logger';
import { insertPrices } from '@/database/queries/prices';
import { redisClient } from '@/redis/client';
import { getProviderByName } from '@/database/queries/providers';
import { getTokensBySymbol } from '@/database/queries/tokens';


const PRICE_UPDATE_CHANNEL = 'price-updates';

async function getTokenIdMap(symbols: string[]): Promise<Map<string, number>> {
  const tokens = await getTokensBySymbol(symbols);
  return new Map(tokens.map(t => [t.symbol, t.id]));
}

export const savePrices = async (prices: PriceData[], providerName: string): Promise<number> => {
  if (!prices || prices.length === 0) {
    logger.warn(`PriceService received empty prices array for ${providerName}. No prices to save.`);
    return 0;
  }
  try {

    const provider = await getProviderByName(providerName);
    const symbols = prices.map(p => p.symbol);
    const tokenIdMap = await getTokenIdMap(symbols);

    const now = new Date();
    const pricesToInsert = prices
      .map(priceData => {
        const tokenId = tokenIdMap.get(priceData.symbol);
        if (!tokenId) {
          logger.warn(`PriceService token "${priceData.symbol}" not found in DB. Skipping price entry.`);
          return null;
        }
        return {
          token_id: tokenId,
          provider_id: provider.id,
          price_usd: priceData.price.toString(),
          timestamp: now,
          symbol: priceData.symbol,
        };
      })
      .filter((provider) => provider !== null)

    if (pricesToInsert.length > 0) {

      const insertedCount =  await insertPrices(pricesToInsert.map(({ symbol, ...rest }) => rest));
      await redisClient.publish(PRICE_UPDATE_CHANNEL, JSON.stringify(pricesToInsert));
      logger.info(`PriceService saved ${pricesToInsert.length} prices for "${providerName}".`);      
      return insertedCount;
    } else {
      logger.warn(`PriceService no valid prices to insert for "${providerName}" after filtering.`);
      return 0;
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error(`PriceService error saving prices for "${providerName}": ${errorMessage}`);
    throw error;
  }
}
