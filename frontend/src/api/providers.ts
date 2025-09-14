import { http } from "../lib/http";

export interface Provider {
  id: number;
  name: string;
}

export async function getProviders(): Promise<Provider[]> {
  return http.get("/api/providers");
}
