import { Inject, Injectable } from "@nestjs/common";
import { getDrizzleToken } from "@nestjs/drizzle";
import { Transactional } from "@nestplatform/transactional";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { randomUUID } from "node:crypto";
import { orders } from "./order.schema";

@Injectable()
export class OrderService {
  constructor(@Inject(getDrizzleToken()) private readonly db: NodePgDatabase) {}

  @Transactional()
  async createOrder(id: string = randomUUID()) {
    await this.db.insert(orders).values({ id });
    return { id };
  }

  @Transactional()
  async createOrderWithRollback(id: string = randomUUID()) {
    await this.db.insert(orders).values({ id });
    throw new Error("rollback example");
  }

  async findAll() {
    return this.db.select().from(orders).orderBy(orders.id);
  }
}
