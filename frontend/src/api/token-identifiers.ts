import { http } from "../lib/http";
import type { Token } from "./tokens";

export interface TokenIdentifier {
  id: number;
  token_id: number;
  provider_id: number;
  provider_token_id: string;
}

export interface MappedToken extends TokenIdentifier {
  token: Token;
}

export async function getMappedIdentifiers(
  providerId: number
): Promise<MappedToken[]> {
  return http.get(`/api/token-identifiers?providerId=${providerId}`);
}

export async function createIdentifier(
  tokenId: number,
  providerId: number,
  providerTokenId: string
): Promise<TokenIdentifier[]> {
  return http.post("/api/token-identifiers", {
    tokenId,
    providerId,
    providerTokenId,
  });
}

export async function deleteIdentifier(
  identifierId: number
): Promise<TokenIdentifier[]> {
  return http.delete(`/api/token-identifiers/${identifierId}`);
}
