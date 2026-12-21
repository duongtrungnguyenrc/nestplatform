# Drizzle transaction example

Uses the official `@nestjs/drizzle` module, Drizzle ORM with node-postgres, and `@nestplatform/transactional-drizzle`. The database is registered with `DrizzleModule.forRoot()` and injected with `getDrizzleToken()` into both the transaction adapter and service. See the [adapter guide](../../packages/transactional-drizzle/README.md).

From the repository root, using an isolated PostgreSQL database:

```bash
npm ci
npm run build
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres npm run test:runtime -w drizzle-transactional-example
```

The example creates a demonstration table, checks commit and rollback with Drizzle's typed query builder, removes its own rows, and closes the pool. It exits nonzero if verification fails. For an application-owned pool, `autoCloseConnection: false` prevents the Nest module from also closing it.
