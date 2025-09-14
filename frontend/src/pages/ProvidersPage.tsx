import { useState, useEffect, useCallback } from 'react';
import { getProviders, type Provider } from '../api/providers';
import { getTokens, type Token } from '../api/tokens';
import { createIdentifier, deleteIdentifier, getMappedIdentifiers, type MappedToken } from '../api/token-identifiers';
import { Spinner } from "../components/Spinner/Spinner";


const TokenMappingRow = ({ token, mapping, providerId, onActionSuccess }: {
    token: Token;
    mapping: MappedToken | undefined;
    providerId: number;
    onActionSuccess: () => void;
}) => {
    const [providerTokenId, setProviderTokenId] = useState('');
    const [isMapped, setIsMapped] = useState(false);
    const [error, setError] = useState('');

    const handleSave = async () => {
        if (!providerTokenId.trim()) {
            setError('Provider ID cannot be empty.');
            return;
        }
        setIsMapped(true);
        setError('');
        try {
            await createIdentifier(token.id, providerId, providerTokenId);
            setProviderTokenId('');
            onActionSuccess();
        } catch (e) {
            setError('Failed to save mapping. It may already exist.');
        } finally {
            setIsMapped(false);
        }
    };

    const handleDelete = async () => {
        if (mapping) {
            setIsMapped(true);
            try {
                await deleteIdentifier(mapping.id);
                onActionSuccess();
            } catch (e) {
                setError('Failed to delete mapping.');
            } finally {
                setIsMapped(false);
            }
        }
    };

    return (
        <div className="p-3 border-b border-slate-200 last:border-b-0">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                <div>
                    <div className="font-bold text-slate-800">{token.symbol}</div>
                    <div className="text-sm text-slate-500">{token.name}</div>
                </div>
                {mapping ? (
                    <>
                        <div className="font-mono bg-slate-100 p-2 rounded-md text-slate-600 truncate" title={mapping.provider_token_id}>
                            {mapping.provider_token_id}
                        </div>
                        <div className="flex justify-end">
                            <button
                                onClick={handleDelete}
                                disabled={isMapped}
                                className=" bg-green-200 text-green-700 font-semibold px-4 py-2 rounded-md hover:bg-green-300 transition disabled:opacity-50 w-28"
                            >
                                {isMapped ? '...' : 'Unmap'}
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <input
                            type="text"
                            value={providerTokenId}
                            onChange={(e) => setProviderTokenId(e.target.value)}
                            placeholder={`Enter Provider ID`}
                            className="p-2 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                        />
                        <div className="flex justify-end">
                            <button
                                onClick={handleSave}
                                disabled={isMapped}
                                className="bg-red-200 text-red-600 font-semibold px-4 py-2 rounded-md hover:bg-red-300 transition disabled:opacity-50 w-28"
                            >
                                {isMapped ? '...' : 'Map'}
                            </button>
                        </div>
                    </>
                )}
            </div>
            {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
        </div>
    );
};



export default function ProvidersPage() {
    const [providers, setProviders] = useState<Provider[]>([]);
    const [allTokens, setAllTokens] = useState<Token[]>([]);
    const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null);
    const [tokenMappings, setTokenMappings] = useState<Map<number, MappedToken>>(new Map());
    const [isLoading, setIsLoading] = useState(true);
    // const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                setIsLoading(true);
                const [fetchedProviders, fetchedTokens] = await Promise.all([
                    getProviders(),
                    getTokens()
                ]);
                setProviders(fetchedProviders);
                setAllTokens(fetchedTokens);
                if (fetchedProviders.length > 0) {
                    setSelectedProvider(fetchedProviders[0]);
                }
            } catch (e) {
                console.log("Failed to load initial data. Please check the API server.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchInitialData();
    }, []);

    // Fetch mapping data for the currently selected provider
    const fetchMappingsForProvider = useCallback(async (provider: Provider) => {
        setIsLoading(true);
        // setError(null);
        try {
            const mappedIdentifiers = await getMappedIdentifiers(provider.id);
            // Convert the array of mappings into a Map for easy lookups
            const mappingMap = new Map(mappedIdentifiers.map(m => [m.token_id, m]));
            setTokenMappings(mappingMap);
        } catch (e) {
            // setError(`Failed to load token mappings for ${provider.name}.`);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (selectedProvider) {
            fetchMappingsForProvider(selectedProvider);
        }
    }, [selectedProvider, fetchMappingsForProvider]);

    return (
        <div className="bg-slate-50 min-h-screen font-sans">
            <div className="container mx-auto p-4 md:p-8">
                <header className="mb-8">
                    <h1 className="text-4xl font-bold text-slate-800">Token Mappings</h1>
                    <p className="text-slate-500">Configure which tokens each data provider should track.</p>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    <aside className="lg:col-span-1">
                        <div className="bg-white p-4 rounded-lg shadow-sm">
                            <h2 className="text-xl font-semibold text-slate-700 mb-4 border-b pb-2">Providers</h2>
                            {isLoading && providers.length === 0 ? <Spinner /> : (
                                <ul className="space-y-2">
                                    {providers.map(p => (
                                        <li key={p.id}>
                                            <button
                                                onClick={() => setSelectedProvider(p)}
                                                className={`w-full text-left px-4 py-3 rounded-md transition font-semibold ${selectedProvider?.id === p.id
                                                        ? 'bg-blue-500 text-white shadow-md'
                                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                    }`}
                                            >
                                                {p.name}
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </aside>

                    <main className="lg:col-span-3">
                        <div className="bg-white rounded-lg shadow-sm">
                            {!selectedProvider ? (
                                <div className="p-8 text-center text-slate-500">Select a provider to begin.</div>
                            ) : isLoading ? (
                                <Spinner />
                            ) : (
                                <div>
                                    <div className="p-4 border-b">
                                        <h3 className="text-2xl font-semibold text-slate-700">
                                            Mappings for {selectedProvider.name}
                                        </h3>
                                    </div>
                                    <div>
                                        {allTokens.map(token => (
                                            <TokenMappingRow
                                                key={token.id}
                                                token={token}
                                                mapping={tokenMappings.get(token.id)}
                                                providerId={selectedProvider.id}
                                                onActionSuccess={() => fetchMappingsForProvider(selectedProvider)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}

