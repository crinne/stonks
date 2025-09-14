import knex from "@/database/connection";
import type { Token } from "@/database/models/token";

export const createToken = async (name: string, symbol: string): Promise<Token> => {
    const [token] = await knex('tokens').insert({ name, symbol: symbol.toUpperCase() }).returning('*');
     if (!token) {
        throw new Error(`Test helper failed to create token: ${symbol}`);
    }
    return token;
};
