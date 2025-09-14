import knex from "@/database/connection";
import type { Price } from "@/database/models/price";


export const createPrice = async (
    tokenId: number, 
    providerId: number, 
    priceUsd: string, 
    timestamp?: Date
): Promise<Price> => {
    const [price] = await knex('prices')
        .insert({
            token_id: tokenId,
            provider_id: providerId,
            price_usd: priceUsd,
            timestamp: timestamp || new Date(),
        })
        .returning('*');
    
    if (!price) {
        throw new Error('Test helper failed to create price record.');
    }
    return price;
};
