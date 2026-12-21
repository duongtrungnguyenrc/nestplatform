import "reflect-metadata";
import { strict as assert } from "node:assert";
import { randomUUID } from "node:crypto";
import { Inject, Injectable, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { DrizzleModule, getDrizzleToken } from "@nestjs/drizzle";
import { Transactional, TransactionalModule } from "@nestplatform/transactional";
import { DrizzleTransactionAdapter } from "@nestplatform/transactional-drizzle";
import { inArray, sql } from "drizzle-orm";
import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { pgTable, uuid } from "drizzle-orm/pg-core";
import { Pool } from "pg";

const orders = pgTable("transactional_drizzle_example", { id: uuid("id").primaryKey() });
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

@Injectable()
class OrderService {
  constructor(@Inject(getDrizzleToken()) private readonly db: NodePgDatabase) {}

  @Transactional()
  async create(id: string, reject = false): Promise<void> {
    await this.db.insert(orders).values({ id });
    if (reject) throw new Error("rollback example");
  }
}

@Module({
  imports: [
    DrizzleModule.forRoot({ db, autoCloseConnection: false }),
    TransactionalModule.registerAsync({
      inject: [getDrizzleToken()],
      useFactory: (database: NodePgDatabase) => ({ adapters: new DrizzleTransactionAdapter(database) }),
    }),
  ],
  providers: [OrderService],
})
class AppModule {}

async function main() {
  const ids = [randomUUID(), randomUUID()];
  try {
    await db.execute(sql`CREATE TABLE IF NOT EXISTS transactional_drizzle_example (id uuid PRIMARY KEY)`);
    const app = await NestFactory.createApplicationContext(AppModule);
    try {
      const service = app.get(OrderService);
      await service.create(ids[0]);
      await assert.rejects(service.create(ids[1], true), /rollback example/);
      const result = await db.select().from(orders).where(inArray(orders.id, ids));
      assert.deepEqual(result, [{ id: ids[0] }]);
      console.log("Drizzle commit and rollback verified");
    } finally {
      await app.close();
    }
  } finally {
    try {
      await db.delete(orders).where(inArray(orders.id, ids));
    } finally {
      await pool.end();
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
