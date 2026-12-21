const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { NestFactory } = require("@nestjs/core");
const { getDrizzleToken } = require("@nestjs/drizzle");
const { inArray } = require("drizzle-orm");
const { AppModule } = require("../dist/app.module");
const { orders } = require("../dist/order.schema");

async function main() {
  const ids = [randomUUID(), randomUUID()];
  const app = await NestFactory.create(AppModule, { logger: false });
  const db = app.get(getDrizzleToken());
  try {
    await app.listen(0, "127.0.0.1");
    const url = `${await app.getUrl()}/orders`;
    const post = (path, id) =>
      fetch(`${url}${path}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
    const created = await post("", ids[0]);
    assert.equal(created.status, 201);
    assert.deepEqual(await created.json(), { id: ids[0] });
    assert.equal((await post("/test-explicit-rollback", ids[1])).status, 500);
    const response = await fetch(url);
    assert.equal(response.status, 200);
    assert.deepEqual(
      (await response.json()).filter((row) => ids.includes(row.id)),
      [{ id: ids[0] }],
    );
    const result = await db.select().from(orders).where(inArray(orders.id, ids));
    assert.deepEqual(result, [{ id: ids[0] }]);
    console.log("Drizzle commit and rollback verified");
  } finally {
    try {
      await db.delete(orders).where(inArray(orders.id, ids));
    } finally {
      await app.close();
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
