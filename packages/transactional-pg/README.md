# @nestplatform/transactional-pg

PG adapter for `@nestplatform/transactional`, backed by the `pg` package.

## Installation

```bash
npm install @nestplatform/transactional @nestplatform/transactional-pg pg
```

## Basic Usage

Supports NestJS 8–12, `pg` 8.x, and transactional core 2.x. See the [core guide](../transactional/README.md) for decorators and the [runnable PostgreSQL example](../../example/transactional-pg/README.md) for commit and rollback verification.

### 1. Register the adapter

```typescript
import { Module } from "@nestjs/common";
import { Pool } from "pg";
import { TransactionalModule } from "@nestplatform/transactional";
import { PgTransactionAdapter } from "@nestplatform/transactional-pg";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

@Module({
  providers: [{ provide: Pool, useValue: pool }],
  imports: [TransactionalModule.register({ adapters: new PgTransactionAdapter(pool) })],
})
export class AppModule {}
```

### 2. Use `@Transactional` in your services

```typescript
import { Injectable } from "@nestjs/common";
import { Pool } from "pg";
import { Transactional } from "@nestplatform/transactional";

@Injectable()
export class OrderService {
  constructor(private readonly pool: Pool) {}

  @Transactional()
  async createOrder(productName: string, amount: number) {
    const result = await this.pool.query("INSERT INTO orders(product_name, amount) VALUES($1, $2) RETURNING *", [productName, amount]);

    return result.rows[0];
  }
}
```

## Features

The application owns the pool lifecycle. Close the pool on shutdown; use the same pool instance in the adapter and injected services. `REQUIRES_NEW` needs a separate available pool client.

- **Propagation Support**: Supports `REQUIRED`, `REQUIRES_NEW`, and `NESTED` via PostgreSQL savepoints.
- **Auto-client binding**: Calls to injected `Pool.query()` and promise-based `Pool.connect()` use the active transaction client.
- **Isolation Levels**: Supports `READ UNCOMMITTED`, `READ COMMITTED`, `REPEATABLE READ`, and `SERIALIZABLE`.
- **Synchronizations**: Supports `beforeCommit`, `afterCommit`, `afterRollback`, and `afterCompletion` hooks.

## License

MIT
