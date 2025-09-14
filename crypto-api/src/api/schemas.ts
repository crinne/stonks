import z from "zod";


export const jobRunQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().default(25),
});

export const createIdentifierMappingBodySchema = z.object({
  tokenId: z.number().int().positive(),
  providerId: z.number().int().positive(),
  providerTokenId: z.string().min(1),
});

export const getMappedTokensQuerySchema = z.object({
  providerId: z.coerce.number().int().positive()
});

export const createTokenBodySchema = z.object({
  symbol: z.string().min(1).max(20),
  name: z.string().min(1).max(100),
  identifiers: z.array(
    z.object({
      providerName: z.string(),
      providerTokenId: z.string(),
    })
  ).optional(),
});

export const getUnmappedTokensQuerySchema = z.object({
  providerId: z.coerce.number().int().positive()
});
