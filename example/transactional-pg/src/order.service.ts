import { Inject, Injectable } from "@nestjs/common";
import { Transactional } from "@nestplatform/transactional";
import { Pool } from "pg";
import { randomUUID } from "node:crypto";
import { OrderRepository } from "./order.repository";

@Injectable()
export class OrderService {
  constructor(
    @Inject(Pool) private readonly pool: Pool,
    private readonly orderRepository: OrderRepository,
  ) {}

  @Transactional()
  async createOrder(id: string = randomUUID()) {
    await this.insertOrder(id);
    return { id };
  }

  @Transactional()
  async createOrderWithRollback(id: string = randomUUID()) {
    await this.insertOrder(id);
    throw new Error("rollback example");
  }

  async findAll() {
    const result = await this.pool.query("SELECT id FROM transactional_pg_example ORDER BY id");
    return result.rows;
  }

  private async insertOrder(id: string) {
    const before = await this.pool.query("SELECT pg_backend_pid() AS pid");
    const repositoryPid = await this.orderRepository.insert(id);
    const after = await this.pool.query("SELECT pg_backend_pid() AS pid");

    if (before.rows[0].pid !== repositoryPid || after.rows[0].pid !== repositoryPid) {
      throw new Error("Order insert did not use the active transaction client");
    }
  }
}
