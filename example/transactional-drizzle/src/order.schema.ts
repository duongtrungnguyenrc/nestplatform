import { pgTable, uuid } from "drizzle-orm/pg-core";

export const orders = pgTable("transactional_drizzle_example", { id: uuid("id").primaryKey() });
