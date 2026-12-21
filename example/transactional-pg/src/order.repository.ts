import { Inject, Injectable } from "@nestjs/common";
import { Pool } from "pg";

@Injectable()
export class OrderRepository {
  constructor(@Inject(Pool) private readonly pool: Pool) {}

  async insert(id: string): Promise<number> {
    const client = await this.pool.connect();
    try {
      await client.query("INSERT INTO transactional_pg_example (id) VALUES ($1)", [id]);
      const result = await client.query<{ pid: number }>("SELECT pg_backend_pid() AS pid");
      return result.rows[0].pid;
    } finally {
      client.release();
    }
  }
}
