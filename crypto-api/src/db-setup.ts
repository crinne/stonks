import knex from "./database/connection";
import { Client } from "pg";
import { postgresConfig } from "./config";
import logger from "@/utils/logger";

logger.info("Started prerun script.");

async function ensureDatabaseExists() {
  const dbName = postgresConfig.database;

  const client = new Client({
    host: postgresConfig.host,
    port: Number(postgresConfig.port),
    user: postgresConfig.user,
    password: postgresConfig.password,
    database: "postgres",
  });

  await client.connect();
  const res = await client.query(
    `SELECT 1 FROM pg_database WHERE datname = $1`,
    [dbName]
  );
  if (res.rowCount === 0) {
    await client.query(`CREATE DATABASE ${dbName}`);
    logger.info(`Created database ${dbName}`);
  } else {
    logger.info(`Database ${dbName} already exists`);
  }

  await client.end();
}

async function dropAndRecreateTestDatabase() {
  const dbName = postgresConfig.database;
  const client = new Client({
    host: postgresConfig.host,
    port: Number(postgresConfig.port),
    user: postgresConfig.user,
    password: postgresConfig.password,
    database: "postgres",
  });

  
  await client.connect();

  try {
    logger.info(`Dropping test database: ${dbName}`);
    await client.query(`DROP DATABASE IF EXISTS ${dbName}`);
  } catch (err) {
    logger.error("Failed to drop test DB:", err);
  }

  try {
    logger.info(`Creating test database: ${dbName}`);
    await client.query(`CREATE DATABASE ${dbName}`);
  } catch (err) {
    logger.error("Failed to create test DB:", err);
    throw err;
  } finally {
    await client.end();
  }
}

async function runSeeds() {
  const tokenCountResult = await knex('tokens').count().first();
  const tokenCount = tokenCountResult ? Number(tokenCountResult.count) : 0;
  
  if (tokenCount > 0) {
    logger.info("Tokens table is not empty, skipping seeds.");
    return;
  }

  logger.info("Tokens table is empty, running database seeds...");
  try {
    await knex.seed.run();
    logger.info("Database seeds completed successfully.");
  } catch (err) {
    logger.error("Failed to run seeds:", err);
    throw new Error("Seeding failed");
  }
}

export const preRun = async () => {
  try {
    if (process.env.NODE_ENV === "test") {      
      await dropAndRecreateTestDatabase();
    }    
    await ensureDatabaseExists();
    logger.info("Running Knex migrations…");
    await knex.migrate.latest();
    await runSeeds();
    logger.info("Prerequisites complete.");
  } catch (err) {
    logger.error("Pre-run failed:", err);
    process.exit(1);
  }
};
