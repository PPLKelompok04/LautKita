import pg from "pg";

// Kolom timestamp & date disimpan dalam UTC, jadi dibaca sebagai UTC juga.
pg.types.setTypeParser(1114, (s) => new Date(s.replace(" ", "T") + "Z"));
pg.types.setTypeParser(1082, (s) => new Date(s + "T00:00:00Z"));
// Date dari JS juga dikirim dalam UTC (kalau tidak, ikut zona waktu laptop/server).
pg.defaults.parseInputDatesAsUTC = true;
// Hasil count(*) bertipe bigint, ubah ke number biasa.
pg.types.setTypeParser(20, Number);

const url = process.env.DATABASE_URL;
const lokal = /@(localhost|127\.0\.0\.1)[:/]/.test(url ?? "");

const g = globalThis;
export const pool =
  g.pgPool ??
  new pg.Pool({
    connectionString: url,
    ssl: lokal ? false : { rejectUnauthorized: false },
    max: 5,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 30_000,
    keepAlive: true,
  });
if (!g.pgPool) {
  // koneksi idle yang diputus server jangan sampai bikin proses crash
  pool.on("error", (e) => console.error("Koneksi database terputus:", e.code || e.message));
}
if (process.env.NODE_ENV !== "production") g.pgPool = pool;

// Ambil koneksi dari pool, coba sekali lagi kalau gagal nyambung (jaringan/DNS sesaat).
async function sambung() {
  try {
    return await pool.connect();
  } catch (e) {
    console.error("Gagal konek database, coba lagi:", e.code || e.message);
    await new Promise((r) => setTimeout(r, 500));
    return pool.connect();
  }
}

// Semua baris hasil query.
export async function query(sql, params = []) {
  const client = await sambung();
  try {
    return (await client.query(sql, params)).rows;
  } finally {
    client.release();
  }
}

// Baris pertama saja, atau null kalau kosong.
export async function satu(sql, params = []) {
  const rows = await query(sql, params);
  return rows[0] ?? null;
}

// Pola pencarian untuk ILIKE: "abc" -> "%abc%". Tanda % dan _ dari user dianggap huruf biasa.
export function pola(q) {
  return `%${String(q ?? "").replace(/[\\%_]/g, "\\$&")}%`;
}

// Jalankan beberapa query dalam satu transaksi.
// fn menerima { query, satu } yang memakai koneksi yang sama.
export async function transaksi(fn) {
  const client = await sambung();
  const q = async (sql, params = []) => (await client.query(sql, params)).rows;
  try {
    await client.query("BEGIN");
    const hasil = await fn({ query: q, satu: async (sql, params) => (await q(sql, params))[0] ?? null });
    await client.query("COMMIT");
    return hasil;
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    client.release();
  }
}
