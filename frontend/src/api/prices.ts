import { http } from "../lib/http";

export interface Price {
  symbol: string;
  price: number;
}

export async function getLatestPrices(): Promise<Price[]> {
  return http.get("/api/prices/latest");
}
