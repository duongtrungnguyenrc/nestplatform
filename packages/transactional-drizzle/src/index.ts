import {
  ITransactionAdapter,
  RollbackOnError,
  RollbackOnErrorPredicate,
  TransactionContext,
  TransactionExecuteOptions,
  TransactionProxyContext,
  TransactionProxyResource,
  TransactionPropagation,
  TransactionStore,
} from "@nestplatform/transactional";

export interface DrizzleDatabase<TTransaction extends object = object> {
  transaction<T>(callback: (transaction: TTransaction) => Promise<T>, config?: object): Promise<T>;
}

type TransactionOutcome<T> = { status: "success"; value: T } | { status: "error"; error: unknown };

/**
 * Drizzle ORM transaction adapter.
 *
 * Supports REQUIRED, REQUIRES_NEW, and NESTED propagation. NESTED uses
 * Drizzle's transaction-on-transaction API, which maps to a savepoint.
 */
export class DrizzleTransactionAdapter<TTransaction extends object = object> implements ITransactionAdapter {
  constructor(private readonly database: DrizzleDatabase<TTransaction>) {}

  async execute<T>(callback: () => Promise<T>, options: TransactionExecuteOptions): Promise<T> {
    switch (options.propagation) {
      case TransactionPropagation.REQUIRED:
        return this.executeRequired(callback, options);
      case TransactionPropagation.REQUIRES_NEW:
        return this.runInTransaction(callback, options);
      case TransactionPropagation.NESTED:
        return this.executeNested(callback, options);
      default:
        return this.executeRequired(callback, options);
    }
  }

  getActiveTransaction(): TTransaction | undefined {
    const store = TransactionContext.getStore();
    return store?.adapterKey === "drizzle" ? (store.transaction as TTransaction) : undefined;
  }

  proxyResource(value: any, _context: TransactionProxyContext): TransactionProxyResource | undefined {
    if (!isDrizzleDatabase(value)) {
      return undefined;
    }

    const transaction = this.getActiveTransaction();
    if (!transaction) {
      return { value };
    }

    const adapter = this;
    return {
      value: new Proxy(value, {
        get(target, property) {
          const currentTransaction = adapter.getActiveTransaction();
          const source = currentTransaction ?? target;
          const result = Reflect.get(source, property, source);
          return typeof result === "function" ? result.bind(source) : result;
        },
      }),
    };
  }

  private async executeRequired<T>(callback: () => Promise<T>, options: TransactionExecuteOptions): Promise<T> {
    if (this.getActiveTransaction()) {
      return callback();
    }
    return this.runInTransaction(callback, options);
  }

  private async executeNested<T>(callback: () => Promise<T>, options: TransactionExecuteOptions): Promise<T> {
    const transaction = this.getActiveTransaction() as
      | (TTransaction & {
          transaction?: <TResult>(callback: (nested: TTransaction) => Promise<TResult>) => Promise<TResult>;
        })
      | undefined;

    if (!transaction) {
      return this.runInTransaction(callback, options);
    }

    if (typeof transaction.transaction !== "function") {
      throw new Error("The current Drizzle transaction does not support nested transactions.");
    }

    const store = TransactionContext.getStore() as TransactionStore;
    const outcome: TransactionOutcome<T> = await transaction.transaction(async (nestedTransaction) => {
      const nestedStore: TransactionStore = { ...store, transaction: nestedTransaction };
      try {
        const value = await TransactionContext.run(nestedStore, callback);
        return { status: "success", value };
      } catch (error) {
        if (shouldRollback(error, options.rollbackOnError)) {
          throw error;
        }
        return { status: "error", error };
      }
    });

    if (outcome.status === "error") {
      throw outcome.error;
    }
    return outcome.value;
  }

  private async runInTransaction<T>(callback: () => Promise<T>, options: TransactionExecuteOptions): Promise<T> {
    const config = options.isolation ? { isolationLevel: options.isolation.toLowerCase() } : undefined;
    let outcome: TransactionOutcome<T>;
    let store: TransactionStore | undefined;

    try {
      outcome = await this.database.transaction(async (transaction) => {
        store = { transaction, adapterKey: "drizzle" };
        try {
          const value = await TransactionContext.run(store, callback);
          await TransactionContext.run(store, () => TransactionContext.invokeBeforeCommit());
          return { status: "success", value };
        } catch (error) {
          if (shouldRollback(error, options.rollbackOnError)) {
            throw error;
          }
          return { status: "error", error };
        }
      }, config);
    } catch (error) {
      if (store) {
        await TransactionContext.run(store, async () => {
          await TransactionContext.invokeAfterRollback(error);
          await TransactionContext.invokeAfterCompletion("rolled-back");
        });
      }
      throw error;
    }

    if (store) {
      await TransactionContext.run(store, async () => {
        await TransactionContext.invokeAfterCommit();
        await TransactionContext.invokeAfterCompletion("committed");
      });
    }

    if (outcome.status === "error") {
      throw outcome.error;
    }
    return outcome.value;
  }
}

function isDrizzleDatabase(value: any): value is DrizzleDatabase<object> {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.transaction === "function" &&
    (typeof value.select === "function" || typeof value.insert === "function" || typeof value.execute === "function")
  );
}

function shouldRollback(error: any, rollbackOnError?: RollbackOnError): boolean {
  if (rollbackOnError === undefined || rollbackOnError === true) {
    return true;
  }
  if (rollbackOnError === false) {
    return false;
  }

  const errors = Array.isArray(rollbackOnError) ? rollbackOnError : [rollbackOnError];
  for (const errOption of errors) {
    if (typeof errOption === "string") {
      if (error?.name === errOption || error?.constructor?.name === errOption) {
        return true;
      }
    } else if (typeof errOption === "function") {
      try {
        if (error instanceof errOption) {
          return true;
        }
      } catch {}
      try {
        if ((errOption as RollbackOnErrorPredicate)(error) === true) {
          return true;
        }
      } catch {
        continue;
      }
    }
  }
  return false;
}
