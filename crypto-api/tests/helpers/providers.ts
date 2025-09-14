import knex from "@/database/connection";
import type { Provider } from "@/database/models/provider";


export const createProvider = async (name: string): Promise<Provider> => {
    const [provider] = await knex('providers').insert({ name }).returning('*');
    if (!provider) {
        throw new Error(`Test helper failed to create provider: ${name}`);
    }
    return provider;
};
