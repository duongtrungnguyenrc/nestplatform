# PostgreSQL transaction example

Uses a NestJS HTTP application, `pg.Pool`, and `@nestplatform/transactional-pg`. The [adapter guide](../../packages/transactional-pg/README.md) explains registration and transaction propagation.

## Structure

- `src/main.ts`: NestJS bootstrap.
- `src/app.module.ts`: Transactional module configuration.
- `src/database.module.ts`: Pool provider, development table initialization, and shutdown.
- `src/order.controller.ts` and `src/order.service.ts`: HTTP endpoints and transactional operations.
- `src/order.repository.ts`: Undecorated repository using `pool.connect()` and `client.release()` inside a transaction.
- `test/runtime-transactional.js`: HTTP and PostgreSQL verification.

From the repository root, using an isolated PostgreSQL database:

```bash
npm ci
npm run build
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres PORT=3003 npm run start:dev -w pg-transactional-example
```

Create an order with `POST /orders`, list orders with `GET /orders`, or demonstrate rollback with `POST /orders/test-explicit-rollback`. Both POST endpoints accept a JSON body with an optional UUID `id`; the rollback endpoint intentionally returns HTTP 500.

## Runtime test

```bash
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres npm run test:runtime -w pg-transactional-example
```

The test starts the HTTP application on an available port, verifies a successful insert is committed and a rejected insert is rolled back, removes its own rows, and closes the application. The service also verifies that the undecorated repository uses the same PostgreSQL backend connection before and after `client.release()`. It exits nonzero if verification fails.
