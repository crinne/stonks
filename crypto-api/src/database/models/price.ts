export interface Price {
    id: number;
    token_id: number;
    provider_id: number;
    price_usd: string; 
    market_cap_usd: string | null;
    volume_24h_usd: string | null;
    timestamp: Date;
    created_at: Date;
}

export interface LatestPrice {
    price: string;
    symbol: string;
}
