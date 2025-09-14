process.env.NODE_ENV = "test";
process.env.DB_DATABASE = "backend_test";

import { beforeAll, afterEach, afterAll } from "bun:test";
import { preRun } from "@/db-setup";
import knex from "@/database/connection";

beforeAll(async () => {
  await preRun();
});

afterEach(async () => {
  await knex.raw(`TRUNCATE TABLE providers, tokens, token_identifiers, prices RESTART IDENTITY CASCADE;`);
});

afterAll(async () => {
  await knex.destroy();
});
