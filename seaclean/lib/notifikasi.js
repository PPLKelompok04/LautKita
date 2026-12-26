import { query, satu } from "@/lib/db";

const SQL_KIRIM = `insert into notifikasi (id_user, judul, isi, tautan) values ($1, $2, $3, $4)`;

// `db` bisa diisi koneksi transaksi dari transaksi() supaya ikut satu transaksi
export function kirimNotifikasi({ userId, judul, isi, tautan = null }, db) {
  const params = [userId, judul, isi, tautan];
  // sementara: modul yang belum pindah dari Prisma masih mengirim tx Prisma
  if (db?.$executeRawUnsafe) return db.$executeRawUnsafe(SQL_KIRIM, ...params);
  return (db ?? { query }).query(SQL_KIRIM, params);
}

export async function jumlahBelumDibaca(userId) {
  const r = await satu(`select count(*) n from notifikasi where id_user = $1 and not is_dibaca`, [userId]);
  return r.n;
}
