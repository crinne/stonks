import { describe, it, expect, mock, beforeEach, afterEach } from "bun:test";
import type { FetchFn } from '@/integrations/types';
import mockApiResponse from './coinmarketcap-response.json';
import { createCoinMarketCapProvider } from "@/integrations/coin-market-cap";


mock.module('@/utils/logger', () => ({
  default: {
    info: () => {},
    warn: () => {},
    error: () => {},
    debug: () => {},
    log: () => {},
  },
}));

describe('createCoinMarketCapProvider', () => {
  describe('fetchPriceBatch', () => {
    const originalApiKey = process.env.CMC_PRO_API_KEY;
    beforeEach(() => {
      process.env.CMC_PRO_API_KEY = 'test-api-key';
    });
    afterEach(() => {
      process.env.CMC_PRO_API_KEY = originalApiKey;
    });

    it('should fetch and correctly map prices when the API call is successful', async () => {

      const batchToFetch = ['1', '11419'];
      const tokenMap = new Map([
        ['1', 'BTC'],
        ['11419', 'TON'],
      ]);
      const mockFetch: FetchFn = async (url) => {
        return new Response(JSON.stringify(mockApiResponse), { status: 200 });
      };

      const provider = createCoinMarketCapProvider(mockFetch);
      const result = await provider.fetchPriceBatch(batchToFetch, tokenMap, mockFetch);

      expect(result).toEqual([
        { symbol: 'BTC', price: 115809.08098221196 },
      ]);
    });

    it('should throw an error when the network request fails', async () => {
      const batchToFetch = ['1'];
      const tokenMap = new Map([['1', 'BTC']]);
      const mockFetch: FetchFn = async (url) => {
        return new Response(null, { status: 500, statusText: 'Server Error' });
      };

      const provider = createCoinMarketCapProvider(mockFetch);
      await expect(
        provider.fetchPriceBatch(batchToFetch, tokenMap, mockFetch)
      ).rejects.toThrow('CoinMarketCap batch fetch failed: Server Error');
    });

    it('should throw an error if the API key is not configured', async () => {
      delete process.env.CMC_PRO_API_KEY;
      const mockFetch: FetchFn = async () => new Response('{}');

      const provider = createCoinMarketCapProvider(mockFetch);
      await expect(
        provider.fetchPriceBatch(['1'], new Map(), mockFetch)
      ).rejects.toThrow('CoinMarketCap API key is not configured.');
    });

    it('should return an empty array for an empty batch', async () => {
      const mockFetch: FetchFn = async () => new Response('{}');
      const provider = createCoinMarketCapProvider(mockFetch);
      const result = await provider.fetchPriceBatch([], new Map(), mockFetch);

      expect(result).toEqual([]);
    });
  });
});
