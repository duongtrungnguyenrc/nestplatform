import { Global, Inject, Injectable, Module, OnApplicationShutdown, OnModuleInit } from "@nestjs/common";
import { Pool } from "pg";

@Injectable()
class DatabaseLifecycle implements OnModuleInit, OnApplicationShutdown {
  constructor(@Inject(Pool) private readonly pool: Pool) {}

  async onModuleInit() {
    await this.pool.query("CREATE TABLE IF NOT EXISTS transactional_pg_example (id uuid PRIMARY KEY)");
  }

  async onApplicationShutdown() {
    await this.pool.end();
  }
}

@Global()
@Module({
  providers: [{ provide: Pool, useFactory: () => new Pool({ connectionString: process.env.DATABASE_URL }) }, DatabaseLifecycle],
  exports: [Pool],
})
export class DatabaseModule {}
