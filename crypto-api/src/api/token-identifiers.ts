import type { Context } from "hono";
import { validate } from '@/validation/zod';
import { createIdentifier } from '@/database/queries/token-identifiers';
import { deleteMappedToken, getMappedIdentifiers } from '@/services/token';
import { createIdentifierMappingBodySchema, getMappedTokensQuerySchema } from './schemas';


export const createIdentifierMappingHandler = async (c: Context) => {
  const { tokenId, providerId, providerTokenId } = validate(await c.req.json(), createIdentifierMappingBodySchema);

  try {
    const newIdentifier = await createIdentifier(tokenId, providerId, providerTokenId);
    return c.json(newIdentifier, 201);
  } catch (error) {
    return c.json({ error: 'Failed to create identifier. It may already exist.' }, 409);
  }
}

export const deleteIdentifierMappingHandler = async (c: Context) => {
  const deviceId = c.req.param("id");
  await deleteMappedToken(parseInt(deviceId, 10));
  return c.body(null, 204);
}

export const getMappedTokensHandler = async (c: Context) => {
  const { providerId } = validate(c.req.query(), getMappedTokensQuerySchema);
  const tokens = await getMappedIdentifiers(providerId)

  return c.json(tokens);;
}
