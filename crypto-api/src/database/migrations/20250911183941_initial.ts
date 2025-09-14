import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("providers", (table) => {
    table.increments("id").primary();
    table.string("name", 50).notNullable().unique();
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("tokens", (table) => {
    table.increments("id").primary();
    table.string("symbol", 20).notNullable().unique();
    table.string("name", 100).notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });

  await knex.schema.createTable("token_identifiers", (table) => {
    table.increments("id").primary();
    table
      .integer("token_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("tokens")
      .onDelete("CASCADE");
    table
      .integer("provider_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("providers")
      .onDelete("CASCADE");
    table.string("provider_token_id", 100).notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());

    table.unique(["token_id", "provider_id"]);
  });

  await knex.schema.createTable("prices", (table) => {
    table.bigIncrements("id").primary();
    table
      .integer("token_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("tokens")
      .onDelete("CASCADE");
    table
      .integer("provider_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("providers")
      .onDelete("CASCADE");
    table.decimal("price_usd", 20, 10).notNullable(); // Use decimal for precision with financial data
    table.decimal("market_cap_usd", 30, 4).nullable();
    table.decimal("volume_24h_usd", 30, 4).nullable();
    table.timestamp("timestamp").notNullable();
    table.timestamp("created_at").defaultTo(knex.fn.now());
  });


  await knex.schema.alterTable("prices", (table) => {
    table.index(["token_id", "timestamp"], "idx_prices_token_id_timestamp");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("prices");
  await knex.schema.dropTableIfExists("token_identifiers");
  await knex.schema.dropTableIfExists("tokens");
  await knex.schema.dropTableIfExists("providers");
}
