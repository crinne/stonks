export interface TokenIdentifier {
    id: number;
    token_id: number;
    provider_id: number;
    provider_token_id: string;
    created_at: Date;
}

export interface MappedIdentifier {
  id: number;
  token_id: number;
  provider_id: number;
  provider_token_id: string;
  symbol: string;
  name: string;
  created_at: Date;
}

export type ProviderIdentifier = {
  provider_token_id: string;
  symbol: string;
}
