import type { Server } from 'socket.io';
import logger from '@/utils/logger';
import { subscriberClient } from '@/redis/client';
import type { PriceData } from '@/integrations/types';

const PRICE_UPDATE_CHANNEL = 'price-updates';

export function priceUpdater(io: Server) {
  subscriberClient.subscribe(PRICE_UPDATE_CHANNEL, (err) => {
    if (err) {
      logger.error('Failed to subscribe to Redis channel', err);
    } else {
      logger.info(`Subscribed to Redis channel: ${PRICE_UPDATE_CHANNEL}`);
    }
  });
  subscriberClient.on('message', (channel, message) => {    
    if (channel === PRICE_UPDATE_CHANNEL) {
      try {
        const prices: PriceData[] = JSON.parse(message);
        prices.forEach(price => {
          io.to(price.symbol).emit('price-update', price);
        });
      } catch (error) {
        logger.error('Error processing message from Redis Pub/Sub', error);
      }
    }
  });
  logger.info('Redis subscriber initialized and listening for messages.');
}
