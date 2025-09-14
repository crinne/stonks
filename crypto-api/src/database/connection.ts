import { knex } from "knex";
import { knexConfig } from "../config";
import type { Provider } from "./models/provider";
import type { TokenIdentifier } from "./models/token-identifier";
import type { Token } from "./models/token";
import type { Price } from "./models/price";
import type { JobRun } from "./models/job-run";


export const dbConfig = {
  migrations: {
    directory: 'dist/database/migrations',
    tableName: 'migrations'
  }
};

export default knex(knexConfig);
declare module 'knex/types/tables' {
  interface Tables {
    providers: Provider;
    tokens: Token;
    token_identifiers: TokenIdentifier;
    prices: Price;
    job_runs: JobRun;
  }
}
