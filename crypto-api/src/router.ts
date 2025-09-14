import { Hono } from 'hono';
import { createTokenHandler, getTokensHandler, getUnmappedTokensHandler } from './api/token';
import { createIdentifierMappingHandler, deleteIdentifierMappingHandler, getMappedTokensHandler } from './api/token-identifiers';
import { getProvidersHandler } from './api/providers';
import { getLatestPricesHandler } from './api/prices';
import { getJobRunsHandler } from './api/job-runs';
import { cache } from './middlewares/cache';


const router = new Hono();

router.get('/ping', (c) => c.json({ message: 'pong' }));
router.post("/tokens", createTokenHandler)
router.get("/tokens", getTokensHandler)
router.get("/tokens/unmapped", getUnmappedTokensHandler)
router.get("/prices/latest", cache('latest-prices', 10), getLatestPricesHandler)
router.get("/providers", getProvidersHandler)
router.post("/token-identifiers", createIdentifierMappingHandler)
router.delete("/token-identifiers/:id", deleteIdentifierMappingHandler)
router.get("/token-identifiers", getMappedTokensHandler)
router.get("/job-runs", getJobRunsHandler)

export { router };
