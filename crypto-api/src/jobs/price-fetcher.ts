import { createCoinGeckoProvider } from '../integrations/coingecko';
import type { PriceProvider } from '../integrations/types';
import { savePrices } from '../services/prices';
import { createJobRun } from '../services/jobs';
import logger from '@/utils/logger';
import { redisClient } from '@/redis/client';
import { ensureProviderExists } from '@/services/providers';
import { getProviderTokenMapBatch } from '@/services/token';
import { createCoinMarketCapProvider } from '@/integrations/coin-market-cap';

const BATCH_SIZE = 100;

interface ProviderConfig {
  provider: PriceProvider;
  interval: number;
}

const providerSchedule: ProviderConfig[] = [
  {
    provider: createCoinGeckoProvider(),
    interval: Number(process.env.COINGECKO_INTERVAL_MS) || 60 * 1000, // every min
  },
  {
    provider: createCoinMarketCapProvider(),
    interval: Number(process.env.CMC_INTERVAL_MS) || 60 * 1000 // 10 * 60 * 1000,
  },
];

const TICK_INTERVAL = 10 * 1000; // Every 10 seconds

export function startPriceFetcherJob() {
  logger.info('Price fetcher job starting...');
  setInterval(() => {
    providerSchedule.forEach(config => {
      checkAndRunJob(config);
    });
  }, TICK_INTERVAL);
}

async function checkAndRunJob(config: ProviderConfig) {
  const { provider, interval } = config;
  const now = Date.now();
  const lastRunKey = `job:last_run:${provider.name}`;
  const cursorKey = `job:cursor:${provider.name}`;
  const lockKey = `lock:job:${provider.name}`;

  try {
    const [lastRunString, cursorString] = await redisClient.mget(lastRunKey, cursorKey);
    const lastRun = lastRunString ? parseInt(lastRunString, 10) : 0;
    const cursor = cursorString ? parseInt(cursorString, 10) : 0;

    if (cursor > 0 || now - lastRun >= interval) {
      if (await acquireLock(lockKey, interval)) {
        logger.info(`Lock acquired for ${provider.name}. Triggering batch from cursor: ${cursor}.`);

        try {
          await runPriceBatchUpdate(provider, cursor);
        } finally {
          await releaseLock(lockKey);
          logger.info(`Lock released for ${provider.name}.`);
        }
      }
    }
  } catch (error) {
    logger.error(`Scheduler error in checkAndRunJob for ${provider.name}`, { error });
  }
}

async function runPriceBatchUpdate(provider: PriceProvider, cursor: number) {
  const jobName = `provider-sync:${provider.name}`;
  const cursorKey = `job:cursor:${provider.name}`;
  const lastRunKey = `job:last_run:${provider.name}`;
  const startTime = new Date();
  
  try {
    await ensureProviderExists(provider.name);

    const providerTokenMap = await getProviderTokenMapBatch(provider.name, BATCH_SIZE, cursor);
    const batchIds = Array.from(providerTokenMap.keys());

    if (batchIds.length === 0) {
      logger.info(`[${jobName}] All batches complete.`);
      await createJobRun({ job_name: jobName, status: 'success', started_at: startTime, details: 'All batches processed successfully.' });
      await redisClient.del(cursorKey);
      await redisClient.set(lastRunKey, Date.now().toString());
      return;
    }
    const prices = await provider.fetchPriceBatch(batchIds, providerTokenMap, fetch);
    const savedCount = await savePrices(prices, provider.name);
    const nextCursor = cursor + BATCH_SIZE;
    await redisClient.set(cursorKey, nextCursor.toString());
    logger.info(`[${jobName}] Batch complete. Saved ${savedCount} prices. Advanced cursor to ${nextCursor}.`);

  } catch (error) {
    logger.error(`Job [${jobName}] failed during batch from cursor ${cursor}`, { error });
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred.";
    await createJobRun({ job_name: jobName, status: 'failure', started_at: startTime, details: errorMessage });

    await redisClient.del(cursorKey);
  }
}

async function acquireLock(lockKey: string, ttl: number): Promise<boolean> {
  const result = await redisClient.set(lockKey, 'locked', 'PX', ttl, 'NX');
  return result === 'OK';
}

async function releaseLock(lockKey: string): Promise<void> {
  await redisClient.del(lockKey);
}
