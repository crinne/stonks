import { test, expect, describe, it } from "bun:test";
import { app } from "@/app";
import { createProvider } from "../helpers/providers";
import { createToken } from "../helpers/tokens";
import { createPrice } from "../helpers/prices";
import type { LatestPrice } from "@/database/models/price";


describe('GET /prices/latest', () => {
    it('should get the latest price for each token', async () => {
        const provider = await createProvider("TestGecko");
        const btcToken = await createToken("Bitcoin", "BTCC");
        const ethToken = await createToken("Ethereum", "ETHH");

        await createPrice(btcToken.id, provider.id, "115000.50", new Date(Date.now() - 2000));
        await createPrice(btcToken.id, provider.id, "116000.75", new Date(Date.now() - 1000));
        await createPrice(ethToken.id, provider.id, "4500.25", new Date(Date.now() - 500));

        const res = await app.request("/api/prices/latest", { method: "GET" });
        const json = await res.json() as LatestPrice[];

        expect(res.status).toBe(200);
        expect(json).toBeInstanceOf(Array);
        expect(json.length).toBe(2);
        
        const btcResult = json.find((p: LatestPrice) => p.symbol === 'BTCC')!;
        const ethResult = json.find((p: LatestPrice) => p.symbol === 'ETHH')!;

        expect(btcResult.price).toBe("116000.7500000000");
        expect(ethResult.price).toBe("4500.2500000000");
    });

    it('should return an empty array if no prices exist', async () => {
        const response = await app.request('/api/prices/latest');
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(data).toEqual([]);
    });
});