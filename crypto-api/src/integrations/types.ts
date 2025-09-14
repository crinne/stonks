export interface PriceData {
  symbol: string;
  price: number;
}

export type PriceProvider = {
  readonly name: string;
  fetchPriceBatch: (batch: string[], providerTokenMap: Map<string, string>, fetchFn: FetchFn) => Promise<PriceData[]>;
};

export type FetchFn = (url: string, options?: RequestInit) => Promise<Response>;
