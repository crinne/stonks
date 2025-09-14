
import knex from "@/database/connection";
import type { MappedIdentifier, ProviderIdentifier, TokenIdentifier } from "../models/token-identifier";
import { DatabaseError } from "@/errors";


export const createIdentifier = async (tokenId: number, providerId: number, providerTokenId: string): Promise<TokenIdentifier> => {
    const [tokenIdentifier] = await knex('token_identifiers')
        .insert({ token_id: tokenId, provider_id: providerId, provider_token_id: providerTokenId })
        .returning('*');

    if (!tokenIdentifier) {
        throw new DatabaseError("failed to create token identifier");
    }
    return tokenIdentifier;
};

export const deleteIdentifier = async (identifierId: number): Promise<number> => {
    try {
        return knex('token_identifiers')
            .where({ id: identifierId })
            .delete();
    } catch (error) {
        throw new DatabaseError(error);
    }
};

export const getMappedData = async (providerId: number): Promise<MappedIdentifier[]> => {
    return knex('token_identifiers as ti')
        .join('tokens as t', 'ti.token_id', 't.id')
        .where('ti.provider_id', providerId)
        .select(
            'ti.id',
            'ti.token_id',
            'ti.provider_id',
            'ti.provider_token_id',
            't.symbol',
            't.name',
            't.created_at'
        );
}

export const getUnMappedData = async (providerId: number): Promise<MappedIdentifier[]> => {
    return knex('tokens as t')
        .whereNotExists(function () {
            this.select('*')
                .from('token_identifiers as ti')
                .whereRaw('ti.token_id = t.id')
                .andWhere('ti.provider_id', providerId);
        })
        .select('t.id', 't.symbol', 't.name');
}

export const getProviderIdentifiers = async (providerName: string, limit: number, offset: number): Promise<ProviderIdentifier[]> => {
    return knex('token_identifiers as ti')
        .join('providers as p', 'ti.provider_id', 'p.id')
        .join('tokens as t', 'ti.token_id', 't.id')
        .where('p.name', providerName)
        .select('ti.provider_token_id', 't.symbol')
        .limit(limit)
        .offset(offset);
}
