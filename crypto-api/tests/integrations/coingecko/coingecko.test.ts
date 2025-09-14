import { describe, it, expect, mock } from "bun:test";
import { createCoinGeckoProvider } from '@/integrations/coingecko';
import type { FetchFn } from '@/integrations/types';
import mockApiResponse from './coingecko-response.json';

mock.module('@/utils/logger', () => ({
  default: {
    info: () => {},
    warn: () => {},
    error: () => {},
    debug: () => {},
    log: () => {},
  },
}));

describe('createCoinGeckoProvider', () => {
  describe('fetchPriceBatch', () => {
    
    it('should fetch and correctly map prices when the API call is successful', async () => {
      const batchToFetch = ['the-open-network', 'bitcoin'];
      const tokenMap = new Map([
        ['the-open-network', 'TON'],
        ['bitcoin', 'BTC'],
      ]);

      const mockFetch: FetchFn = async (url) => {
        return new Response(JSON.stringify(mockApiResponse), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      };

      const provider = createCoinGeckoProvider(mockFetch);
      const result = await provider.fetchPriceBatch(batchToFetch, tokenMap, mockFetch);

      expect(result).toEqual([
        { symbol: 'BTC', price: 114351 },
        { symbol: 'TON', price: 3.19 },
      ]);
    });

    it('should throw an error when the network request fails', async () => {
      const batchToFetch = ['the-open-network'];
      const tokenMap = new Map([['the-open-network', 'TON']]);
      
      const mockFetch: FetchFn = async (url) => {
        return new Response(null, {
          status: 500,
          statusText: 'Internal Server Error',
        });
      };

      const provider = createCoinGeckoProvider(mockFetch);
      
      await expect(
        provider.fetchPriceBatch(batchToFetch, tokenMap, mockFetch)
      ).rejects.toThrow('CoinGecko batch fetch failed: Internal Server Error');
    });

    it('should return an empty array for an empty batch', async () => {
      const mockFetch: FetchFn = async () => new Response('{}'); // Should not be called
      
      const provider = createCoinGeckoProvider(mockFetch);
      const result = await provider.fetchPriceBatch([], new Map(), mockFetch);

      expect(result).toEqual([]);
    });

  });
});
