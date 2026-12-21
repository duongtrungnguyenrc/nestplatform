# @nestplatform/transactional-drizzle

Drizzle ORM adapter for `@nestplatform/transactional`.

## Installation

```bash
npm install drizzle-orm @nestplatform/transactional @nestplatform/transactional-drizzle
```

For the official NestJS integration, also install `@nestjs/drizzle`:

```bash
npm install @nestjs/drizzle
```

The PostgreSQL example below also needs `pg` (`npm install pg`). Install the driver package required by your chosen Drizzle dialect.

## Supported Versions

| Dependency              | Supported Versions              |
| ----------------------- | ------------------------------- |
| NestJS `@nestjs/common` | 8, 9, 10, 11, 12                |
| NestJS `@nestjs/core`   | 8, 9, 10, 11, 12                |
| Drizzle ORM             | 0.30 and later 0.x versions     |
| `@nestjs/drizzle`       | 0.0.2 (optional; NestJS 11, 12) |
| TypeScript              | 5, 6                            |

Nest packages and Drizzle ORM are peer dependencies; your application supplies its runtime and database driver.
When using `@nestjs/drizzle`, use Node.js >= 20.19 as required by that integration package.

## Usage

Pass an async Drizzle database instance to the adapter. The example uses PostgreSQL; async transaction-capable Drizzle drivers can also be used. Synchronous-only drivers such as `better-sqlite3` are not suitable for asynchronous NestJS service methods.

```typescript
import { Module } from "@nestjs/common";
import { TransactionalModule } from "@nestplatform/transactional";
import { DrizzleTransactionAdapter } from "@nestplatform/transactional-drizzle";
import { db } from "./database";

@Module({
  imports: [
    TransactionalModule.register({
      adapters: new DrizzleTransactionAdapter(db),
    }),
  ],
})
export class AppModule {}
```

`@Transactional()` methods can then use the injected Drizzle database normally. While the method runs, database calls are forwarded to the active transaction.

### With the official `@nestjs/drizzle` module

`@nestjs/drizzle` is an optional peer dependency. Inject the database it registers with `getDrizzleToken()` when creating the transaction adapter:

```typescript
import { Module } from "@nestjs/common";
import { DrizzleModule, getDrizzleToken } from "@nestjs/drizzle";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { TransactionalModule } from "@nestplatform/transactional";
import { DrizzleTransactionAdapter } from "@nestplatform/transactional-drizzle";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

@Module({
  imports: [
    DrizzleModule.forRoot({ db }),
    TransactionalModule.registerAsync({
      inject: [getDrizzleToken()],
      useFactory: (database) => ({
        adapters: new DrizzleTransactionAdapter(database),
      }),
    }),
  ],
})
export class AppModule {}
```

For named Drizzle connections, pass the same connection name to `getDrizzleToken(name)` that you used in `DrizzleModule.forRoot({ name, ... })`. `@nestjs/drizzle` currently supports NestJS 11 and 12; the adapter can also be used directly with NestJS 8–10 or without `@nestjs/drizzle`.

## Propagation and isolation

Run the [NestJS + PostgreSQL example](../../example/transactional-drizzle/README.md) to verify commit and rollback using the official `@nestjs/drizzle` provider. See the [transactional core guide](../transactional/README.md) for decorators and propagation.

- `REQUIRED` joins an active Drizzle transaction or starts one.
- `REQUIRES_NEW` starts a new transaction.
- `NESTED` uses Drizzle's nested transaction API (savepoint); it starts a new transaction when none is active.
- Isolation levels are passed as Drizzle's `isolationLevel` transaction option when starting a transaction. The selected dialect/driver must support that option.
- `rollbackOnError` and transaction synchronization hooks follow the core adapter contract.

## Changelog

### 1.0.0

- Initial release with Drizzle transaction propagation, database resource proxying, rollback control, and synchronization hooks.
- Added integration with the official `@nestjs/drizzle` module through its public `getDrizzleToken()` provider.

## License

MIT
