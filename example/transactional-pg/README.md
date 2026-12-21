# PostgreSQL transaction example

Uses NestJS application context, `pg.Pool`, and `@nestplatform/transactional-pg`. The [adapter guide](../../packages/transactional-pg/README.md) explains registration and transaction propagation.

From the repository root, using an isolated PostgreSQL database:

```bash
npm ci
npm run build
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres npm run test:runtime -w pg-transactional-example
```

The example creates a demonstration table, verifies a successful insert is committed and a rejected insert is rolled back, removes its own rows, and closes the pool. It exits nonzero if verification fails.
