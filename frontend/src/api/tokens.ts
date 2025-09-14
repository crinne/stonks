import { http } from "../lib/http";

export interface Token {
  id: number;
  symbol: string;
  name: string;
}

export async function getTokens(): Promise<Token[]> {
  return http.get("/api/tokens");
}
