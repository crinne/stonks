import knex from '@/database/connection';
import type { Token } from '@/database/models/token';
import { getProviderById } from '@/database/queries/providers';
import { deleteIdentifier, getMappedData, getProviderIdentifiers, getUnMappedData } from '@/database/queries/token-identifiers';
import { getTokenBySymbol, insertNewToken } from '@/database/queries/tokens';
import { BadRequestError, NotFoundError } from '@/errors';
import logger from '@/utils/logger';


export type ProviderTokenMap = Map<string, string>;

export const getProviderTokenMapBatch = async (providerName: string, limit: number, offset: number): Promise<ProviderTokenMap> => {
  try {
    const identifiers = await getProviderIdentifiers(providerName, limit, offset);
    const tokenMap = new Map(identifiers.map(item => [item.provider_token_id, item.symbol]));

    return tokenMap;
  } catch (error) {
    logger.error(`TokenService failed to fetch token map for provider ${providerName}`, error);
    return new Map();
  }
}

export const createToken = async (name: string, symbol:string) => {
  const existingToken = await getTokenBySymbol(symbol.toUpperCase());

  if (existingToken) {
    throw new BadRequestError(`Token with symbol "${symbol}" already exists.`);
  }

  const newToken = await insertNewToken({ name: name, symbol: symbol });
  logger.info(`TokenService successfully created token: ${newToken.symbol}`);
  return newToken;
}

export const getUnmappedTokens = async (providerId: number): Promise<Token[]> => {
  const providerExists = await getProviderById(providerId)

  if (!providerExists) {
    throw new NotFoundError(`Provider with id ${providerId} not found.`);
  }

  return getUnMappedData(providerId);
}

export const deleteMappedToken = async (identifierId: number): Promise<void> => {
  const deletedCount = await deleteIdentifier(identifierId);

  if (deletedCount === 0) {
    throw new NotFoundError(`Identifier mapping with id ${identifierId} not found.`);
  }

  logger.info(`TokenService successfully deleted identifier with id ${identifierId}`);
}

export const getMappedIdentifiers = async (providerId: number) => {
  const providerExists = await getProviderById(providerId)

  if (!providerExists) {
    throw new NotFoundError(`Provider with id ${providerId} not found.`);
  }

  const mappedData = await getMappedData(providerId);

  return mappedData.map(row => {
    const { symbol, name, created_at, ...identifierData } = row;
    return {
      ...identifierData,
      token: {
        id: identifierData.token_id,
        symbol: symbol,
        name: name,
        created_at: created_at,
      }
    };
  });
}
