const assert = require("node:assert/strict");
const { test } = require("node:test");
const { TransactionContext, TransactionPropagation } = require("@nestplatform/transactional");
const { DrizzleTransactionAdapter } = require("../dist");

function createDatabase() {
  const calls = [];
  const database = {
    select() {
      return this.name;
    },
    async transaction(callback, config) {
      calls.push(config);
      const transaction = {
        name: `transaction-${calls.length}`,
        select() {
          return this.name;
        },
        async transaction(nestedCallback) {
          const nested = { ...this, name: "nested-transaction", transaction: this.transaction };
          return nestedCallback(nested);
        },
      };
      return callback(transaction);
    },
    name: "database",
  };
  return { database, calls };
}

function options(propagation = TransactionPropagation.REQUIRED, extra = {}) {
  return { propagation, ...extra };
}

test("starts a transaction and proxies database methods to its transaction", async () => {
  const { database, calls } = createDatabase();
  const adapter = new DrizzleTransactionAdapter(database);

  const value = await adapter.execute(async () => {
    const proxy = adapter.proxyResource(database, { adapterKey: "drizzle" }).value;
    return proxy.select();
  }, options());

  assert.equal(value, "transaction-1");
  assert.equal(calls.length, 1);
});

test("resolves the official @nestjs/drizzle provider in TransactionalModule", async () => {
  const [{ DrizzleModule, getDrizzleToken }, { drizzle }, { NestFactory }, { Module }, { TransactionalModule }] = await Promise.all([
    import("@nestjs/drizzle"),
    import("drizzle-orm/node-postgres"),
    import("@nestjs/core"),
    import("@nestjs/common"),
    import("@nestplatform/transactional"),
  ]);
  const registeredDatabase = drizzle.mock();
  let adapterDatabase;
  let configuredAdapter;

  class TestModule {}
  Module({
    imports: [
      DrizzleModule.forRoot({ db: registeredDatabase }),
      TransactionalModule.registerAsync({
        inject: [getDrizzleToken()],
        useFactory: (registeredDatabase) => {
          adapterDatabase = registeredDatabase;
          configuredAdapter = new DrizzleTransactionAdapter(registeredDatabase);
          return { adapters: configuredAdapter };
        },
      }),
    ],
  })(TestModule);

  const app = await NestFactory.createApplicationContext(TestModule, { logger: false });
  try {
    assert.strictEqual(adapterDatabase, registeredDatabase);
    assert.equal(typeof configuredAdapter.execute, "function");
    assert.strictEqual(configuredAdapter.proxyResource(registeredDatabase, { adapterKey: "drizzle" }).value, registeredDatabase);
  } finally {
    await app.close();
  }
});

test("joins an active transaction and creates a nested savepoint when requested", async () => {
  const { database, calls } = createDatabase();
  const adapter = new DrizzleTransactionAdapter(database);
  const parent = {
    name: "parent",
    select() {
      return this.name;
    },
    transaction: async (callback) => callback({ name: "nested" }),
  };

  await TransactionContext.run({ transaction: parent, adapterKey: "drizzle" }, async () => {
    const joined = await adapter.execute(async () => adapter.getActiveTransaction().name, options());
    const nested = await adapter.execute(async () => adapter.getActiveTransaction().name, options(TransactionPropagation.NESTED));
    assert.equal(joined, "parent");
    assert.equal(nested, "nested");
  });

  assert.equal(calls.length, 0);
});

test("REQUIRES_NEW creates a separate transaction and restores the parent context", async () => {
  const { database, calls } = createDatabase();
  const adapter = new DrizzleTransactionAdapter(database);

  await adapter.execute(async () => {
    const parent = adapter.getActiveTransaction().name;
    const child = await adapter.execute(async () => adapter.getActiveTransaction().name, options(TransactionPropagation.REQUIRES_NEW));

    assert.equal(parent, "transaction-1");
    assert.equal(child, "transaction-2");
    assert.equal(adapter.getActiveTransaction().name, parent);
  }, options());

  assert.equal(calls.length, 2);
});

test("rolls back rejected callbacks and invokes rollback synchronizations", async () => {
  const { database } = createDatabase();
  const adapter = new DrizzleTransactionAdapter(database);
  const error = new Error("transaction failure");
  let rolledBack = false;
  let rollbackHookError;
  database.transaction = async (callback) => {
    try {
      return await callback({ name: "transaction", select() {} });
    } catch (caught) {
      rolledBack = true;
      throw caught;
    }
  };

  await assert.rejects(
    adapter.execute(async () => {
      TransactionContext.addSynchronization({
        afterRollback: (caught) => {
          rollbackHookError = caught;
        },
      });
      throw error;
    }, options()),
    (thrown) => thrown === error,
  );

  assert.equal(rolledBack, true);
  assert.equal(rollbackHookError, error);
});

test("forwards isolation and commits before rethrowing configured non-rollback errors", async () => {
  const { database, calls } = createDatabase();
  const adapter = new DrizzleTransactionAdapter(database);
  const error = new Error("business failure");
  let committed = false;
  database.transaction = async (callback, config) => {
    calls.push(config);
    const outcome = await callback({ name: "transaction", select() {} });
    committed = true;
    return outcome;
  };

  await assert.rejects(
    adapter.execute(
      async () => {
        throw error;
      },
      options(TransactionPropagation.REQUIRED, { isolation: "SERIALIZABLE", rollbackOnError: false }),
    ),
    (thrown) => thrown === error,
  );

  assert.equal(committed, true);
  assert.deepEqual(calls, [{ isolationLevel: "serializable" }]);
});
