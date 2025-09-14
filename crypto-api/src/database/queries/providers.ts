import knex from "@/database/connection";
import type { Provider } from "../models/provider";


export const getProviderByName = async (providerName: string): Promise<Provider> => {
    const provider = await knex('providers').where({ name: providerName }).first('*');

    if (!provider) {
        throw new Error(`Provider name: "${providerName}" could not be found in the database.`);
    }

    return provider;
}

export const getProviderById = async (providerId: number): Promise<Provider> => {
    const provider = await knex('providers').where({ id: providerId }).first('*');

    if (!provider) {
        throw new Error(`Provider with id: "${providerId}" could not be found in the database.`);
    }

    return provider;
}

export const addProvider = async (providerName: string): Promise<number> => {
    const [provider] = await knex('providers').insert({ name: providerName }).returning('id');

    if (!provider) {
        throw new Error(`Provider "${providerName}" could not be found in the database.`);
    }

    return provider.id;
}

export const getProviders = async (): Promise<Provider[]> => {
    return knex('providers');
}
