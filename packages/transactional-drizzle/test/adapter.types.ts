import { drizzle } from "drizzle-orm/node-postgres";
import { DrizzleTransactionAdapter } from "../src";

const database = drizzle.mock();
const adapter = new DrizzleTransactionAdapter(database);
adapter.getActiveTransaction()?.select();
