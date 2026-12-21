import { Inject, Injectable, Module, OnModuleInit } from "@nestjs/common";
import { DrizzleModule, getDrizzleToken } from "@nestjs/drizzle";
import { sql } from "drizzle-orm";
import { drizzle, NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

@Injectable()
class DatabaseLifecycle implements OnModuleInit {
  constructor(@Inject(getDrizzleToken()) private readonly db: NodePgDatabase) {}

  async onModuleInit() {
    await this.db.execute(sql`CREATE TABLE IF NOT EXISTS transactional_drizzle_example (id uuid PRIMARY KEY)`);
  }
}

@Module({
  imports: [DrizzleModule.forRootAsync({ useFactory: () => ({ db: drizzle(new Pool({ connectionString: process.env.DATABASE_URL })) }) })],
  providers: [DatabaseLifecycle],
  exports: [DrizzleModule],
})
export class DatabaseModule {}
