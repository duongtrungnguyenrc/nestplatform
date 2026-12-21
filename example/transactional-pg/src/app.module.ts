import { Module } from "@nestjs/common";
import { TransactionalModule } from "@nestplatform/transactional";
import { PgTransactionAdapter } from "@nestplatform/transactional-pg";
import { Pool } from "pg";
import { DatabaseModule } from "./database.module";
import { OrderController } from "./order.controller";
import { OrderService } from "./order.service";
import { OrderRepository } from "./order.repository";

@Module({
  imports: [
    DatabaseModule,
    TransactionalModule.registerAsync({
      inject: [Pool],
      useFactory: (pool: Pool) => ({ adapters: new PgTransactionAdapter(pool) }),
    }),
  ],
  controllers: [OrderController],
  providers: [OrderService, OrderRepository],
})
export class AppModule {}
