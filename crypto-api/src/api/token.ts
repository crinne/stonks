import type { Context } from "hono";
import { validate } from "@/validation/zod";
import { createToken, getUnmappedTokens } from "@/services/token";
import { getTokens } from "@/database/queries/tokens";
import { createTokenBodySchema, getUnmappedTokensQuerySchema } from "./schemas";


export const createTokenHandler = async (c: Context) => {
  const { name, symbol } = validate(await c.req.json(), createTokenBodySchema);
  const newToken = await createToken(name, symbol);

  return c.json({
    message: 'Token created successfully',
    token: newToken,
  }, 201);
}

export const getTokensHandler = async (c: Context) => {
  const tokens = await getTokens()
  return c.json(tokens);;
}

export const getUnmappedTokensHandler = async (c: Context) => {
  const { providerId } = validate(c.req.query(), getUnmappedTokensQuerySchema);

  const tokens = await getUnmappedTokens(providerId)
  return c.json(tokens);;
}
