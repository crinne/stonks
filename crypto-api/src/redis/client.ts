import Redis from 'ioredis';
import logger from '@/utils/logger';
import { redisConfig } from '@/config';

const redisClient = new Redis({
  ...redisConfig
});
const subscriberClient = new Redis({
  ...redisConfig
});

redisClient.on('connect', () => {
  logger.info('Successfully connected to Redis (Main Client).');
});

redisClient.on('error', (err) => {
  logger.error('Redis Main Client Error', err);
});

subscriberClient.on('connect', () => {
  logger.info('Successfully connected to Redis (Subscriber Client).');
});

subscriberClient.on('error', (err) => {
  logger.error('Redis Subscriber Client Error', err);
});


export { redisClient, subscriberClient };