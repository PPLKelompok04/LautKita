// Jalankan file SQL di db/migrations yang belum pernah dijalankan (urut nama file).
//   npm run db:migrate
// Catatan migrasi tetap di tabel _prisma_migrations supaya database tim yang lama tidak dijalankan ulang.

import { createHash, randomUUID } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { sambung } from "./koneksi.mjs";

const folder = new URL("./migrations/", import.meta.url);

const db = await sambung();
try {
  await db.query(`create table if not exists _prisma_migrations (
    id varchar(36) primary key,
    checksum varchar(64) not null,
    finished_at timestamptz,
    migration_name varchar(255) not null,
    logs text,
    rolled_back_at timestamptz,
    started_at timestamptz not null default now(),
    applied_steps_count integer not null default 0
  )`);
  const { rows } = await db.query(
    `select migration_name from _prisma_migrations where finished_at is not null and rolled_back_at is null`
  );
  const sudah = new Set(rows.map((r) => r.migration_name));

  const file = readdirSync(folder).filter((f) => f.endsWith(".sql")).sort();
  let jalan = 0;
  for (const f of file) {
    const nama = f.replace(/\.sql$/, "");
    if (sudah.has(nama)) continue;
    const sql = readFileSync(new URL(f, folder), "utf8");
    await db.query("BEGIN");
    try {
      await db.query(sql);
      await db.query(
        `insert into _prisma_migrations (id, checksum, migration_name, started_at, finished_at, applied_steps_count)
         values ($1, $2, $3, now(), now(), 1)`,
        [randomUUID(), createHash("sha256").update(sql).digest("hex"), nama]
      );
      await db.query("COMMIT");
    } catch (e) {
      await db.query("ROLLBACK");
      throw new Error(`Migrasi ${nama} gagal: ${e.message}`);
    }
    console.log(`+ ${nama}`);
    jalan++;
  }
  console.log(jalan ? `${jalan} migrasi dijalankan.` : "Database sudah paling baru.");
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await db.end();
}
