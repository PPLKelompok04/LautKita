import pg from "pg";

// sama seperti lib/db.js: waktu dikirim dalam UTC
pg.defaults.parseInputDatesAsUTC = true;

// DIRECT_URL (session pooler) lebih aman untuk migrasi, kalau kosong pakai DATABASE_URL
export async function sambung() {
  const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diisi. Salin .env.example menjadi .env lalu isi URL PostgreSQL.");
  const lokal = /@(localhost|127\.0\.0\.1)[:/]/.test(url);
  const client = new pg.Client({ connectionString: url, ssl: lokal ? false : { rejectUnauthorized: false } });
  await client.connect();
  return client;
}

// simpan tag postingan, tag yang belum ada dibuat sekalian
export async function simpanTag(db, idPostingan, tags) {
  await db.query(
    `with t as (
       insert into tag (nama_tag) select unnest($2::text[])
       on conflict (nama_tag) do update set nama_tag = excluded.nama_tag
       returning id_tag
     )
     insert into postingan_tag (id_postingan, id_tag) select $1, id_tag from t`,
    [idPostingan, tags]
  );
}
