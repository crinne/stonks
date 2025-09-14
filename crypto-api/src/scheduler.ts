import { startPriceFetcherJob } from "./jobs/price-fetcher";
import logger from "./utils/logger";

logger.info("Starting standalone scheduler process...");

startPriceFetcherJob();
