# Drizzle transaction example

Uses the official `@nestjs/drizzle` module, Drizzle ORM with node-postgres, and `@nestplatform/transactional-drizzle`. The database is registered with `DrizzleModule.forRootAsync()` and injected with `getDrizzleToken()` into both the transaction adapter and service. See the [adapter guide](../../packages/transactional-drizzle/README.md).

## Structure

- `src/main.ts`: NestJS bootstrap.
- `src/app.module.ts`: Transactional module configuration.
- `src/database.module.ts`: Official Drizzle module configuration and development table initialization.
- `src/order.schema.ts`: Typed table definition.
- `src/order.controller.ts` and `src/order.service.ts`: HTTP endpoints and transactional operations.
- `test/runtime-transactional.js`: HTTP and PostgreSQL verification.

From the repository root, using an isolated PostgreSQL database:

```bash
npm ci
npm run build
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres PORT=3004 npm run start:dev -w drizzle-transactional-example
```

Create an order with `POST /orders`, list orders with `GET /orders`, or demonstrate rollback with `POST /orders/test-explicit-rollback`. Both POST endpoints accept a JSON body with an optional UUID `id`; the rollback endpoint intentionally returns HTTP 500.

## Runtime test

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres npm run test:runtime -w drizzle-transactional-example
```

The test starts the HTTP application on an available port, checks commit and rollback with Drizzle's typed query builder, removes its own rows, and closes the application. It exits nonzero if verification fails. The official Drizzle module closes its pool on application shutdown.
