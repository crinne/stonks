import type { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  await knex.schema.createTable("job_runs", (table) => {
    table.bigIncrements("id").primary();
    table.string("job_name", 100).notNullable();
    table.string("status", 20).notNullable();
    table.text("details").nullable();
    table.timestamp("started_at").notNullable();
    table.timestamp("completed_at").defaultTo(knex.fn.now());
    table.index(["job_name", "completed_at"], "idx_job_name_by_completed_at");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTable("job_runs");
}
