import { Module } from "@nestjs/common";
import { getDrizzleToken } from "@nestjs/drizzle";
import { TransactionalModule } from "@nestplatform/transactional";
import { DrizzleTransactionAdapter } from "@nestplatform/transactional-drizzle";
import { NodePgDatabase } from "drizzle-orm/node-postgres";
import { DatabaseModule } from "./database.module";
import { OrderController } from "./order.controller";
import { OrderService } from "./order.service";

@Module({
  imports: [
    DatabaseModule,
    TransactionalModule.registerAsync({
      inject: [getDrizzleToken()],
      useFactory: (db: NodePgDatabase) => ({ adapters: new DrizzleTransactionAdapter(db) }),
    }),
  ],
  controllers: [OrderController],
  providers: [OrderService],
})
export class AppModule {}
