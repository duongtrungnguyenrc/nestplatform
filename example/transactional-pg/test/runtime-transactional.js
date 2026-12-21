const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const { NestFactory } = require("@nestjs/core");
const { Pool } = require("pg");
const { AppModule } = require("../dist/app.module");

async function main() {
  const ids = [randomUUID(), randomUUID()];
  const app = await NestFactory.create(AppModule, { logger: false });
  const pool = app.get(Pool);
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
    const result = await pool.query("SELECT id FROM transactional_pg_example WHERE id = ANY($1::uuid[])", [ids]);
    assert.deepEqual(result.rows, [{ id: ids[0] }]);
    console.log("PostgreSQL nested pool.connect(), client.release(), commit and rollback verified");
  } finally {
    try {
      await pool.query("DELETE FROM transactional_pg_example WHERE id = ANY($1::uuid[])", [ids]);
    } finally {
      await app.close();
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
