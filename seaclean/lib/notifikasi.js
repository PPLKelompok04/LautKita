import { query, satu } from "@/lib/db";

const SQL_KIRIM = `insert into notifikasi (id_user, judul, isi, tautan) values ($1, $2, $3, $4)`;

// `db` bisa diisi koneksi transaksi dari transaksi() supaya ikut satu transaksi
export function kirimNotifikasi({ userId, judul, isi, tautan = null }, db) {
  return (db ?? { query }).query(SQL_KIRIM, [userId, judul, isi, tautan]);
}

export async function jumlahBelumDibaca(userId) {
  const r = await satu(`select count(*) n from notifikasi where id_user = $1 and not is_dibaca`, [userId]);
  return r.n;
}
