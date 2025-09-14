import { addProvider, getProviderByName } from "@/database/queries/providers";


export async function ensureProviderExists(providerName: string): Promise<void> {
    try {
        await getProviderByName(providerName);
    } catch (error) {
        await addProvider(providerName);
    }
}
