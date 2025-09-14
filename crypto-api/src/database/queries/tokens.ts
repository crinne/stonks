import knex from "@/database/connection";
import type { Token } from "../models/token";
import { DatabaseError } from "@/errors";


export const getTokens = async (): Promise<Token[]> => {
    return knex('tokens');
}

export const insertNewToken = async (payload: Partial<Token>): Promise<Token> => {
    const [newToken] = await knex('tokens')
        .insert({ ...payload, symbol: payload.symbol?.toUpperCase() })
        .returning("*");
    
    if (!newToken) {
        throw new DatabaseError(new Error("Failed to create new token"));
    }
    return newToken
}

export const getTokenBySymbol = async (symbol: string): Promise<Token | undefined> => {
    return knex('tokens').where({ symbol: symbol }).first();
}

export const getTokensBySymbol = async (symbols: string[]): Promise<Pick<Token, 'symbol' | 'id'>[]> => {
    return knex('tokens').whereIn('symbol', symbols).select('id', 'symbol')
}
