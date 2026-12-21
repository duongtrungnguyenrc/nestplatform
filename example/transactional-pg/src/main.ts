import "reflect-metadata";
import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
import { Inject, Injectable, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { Transactional, TransactionalModule } from "@nestplatform/transactional";
import { PgTransactionAdapter } from "@nestplatform/transactional-pg";
import { Pool } from "pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

@Injectable()
class OrderService {
  constructor(@Inject(Pool) private readonly pool: Pool) {}

  @Transactional()
  async create(id: string, reject = false): Promise<void> {
    await this.pool.query("INSERT INTO transactional_pg_example (id) VALUES ($1)", [id]);
    if (reject) throw new Error("rollback example");
  }
}

@Module({
  imports: [TransactionalModule.register({ adapters: new PgTransactionAdapter(pool) })],
  providers: [{ provide: Pool, useValue: pool }, OrderService],
})
class AppModule {}

async function main() {
  const ids = [randomUUID(), randomUUID()];
  try {
    await pool.query("CREATE TABLE IF NOT EXISTS transactional_pg_example (id uuid PRIMARY KEY)");
    const app = await NestFactory.createApplicationContext(AppModule);
    try {
      const service = app.get(OrderService);
      await service.create(ids[0]);
      await assert.rejects(service.create(ids[1], true), /rollback example/);
      const result = await pool.query("SELECT id FROM transactional_pg_example WHERE id = ANY($1::uuid[])", [ids]);
      assert.deepEqual(result.rows, [{ id: ids[0] }]);
      console.log("PostgreSQL commit and rollback verified");
    } finally {
      await app.close();
    }
  } finally {
    try {
      await pool.query("DELETE FROM transactional_pg_example WHERE id = ANY($1::uuid[])", [ids]);
    } finally {
      await pool.end();
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
