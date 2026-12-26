"use server";

import { refresh } from "next/cache";
import { transaksi } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { DUPLIKAT } from "@/lib/validasi/umum";

// baris kegiatan dikunci (for update) supaya pendaftar yang datang bersamaan antre satu per satu
const KEGIATAN_TERKUNCI = `select status, kuota, tanggal_mulai < (now() at time zone 'utc') as lewat
  from kegiatan where id_kegiatan = $1 for update`;

export async function daftarKegiatan(kegiatanId) {
  const user = await requireRole();
  try {
    await transaksi(async (t) => {
      const kegiatan = await t.satu(KEGIATAN_TERKUNCI, [kegiatanId]);
      if (!kegiatan || kegiatan.status !== "DIBUKA" || kegiatan.lewat) throw new Error("Pendaftaran kegiatan ini sudah ditutup");

      const { terisi } = await t.satu(`select count(*) as terisi from pendaftaran_kegiatan where id_kegiatan = $1`, [kegiatanId]);
      if (terisi >= kegiatan.kuota) throw new Error("Kuota kegiatan sudah penuh");

      await t.query(`insert into pendaftaran_kegiatan (id_kegiatan, id_user) values ($1, $2)`, [kegiatanId, user.id]);
      if (terisi + 1 >= kegiatan.kuota) {
        await t.query(`update kegiatan set status = 'PENUH', updated_at = now() where id_kegiatan = $1`, [kegiatanId]);
      }
    });
  } catch (e) {
    if (e?.code === DUPLIKAT) return { pesan: "Kamu sudah terdaftar di kegiatan ini" };
    return { pesan: e.message };
  }
  refresh();
}

export async function batalDaftar(kegiatanId) {
  const user = await requireRole();
  try {
    await transaksi(async (t) => {
      const kegiatan = await t.satu(KEGIATAN_TERKUNCI, [kegiatanId]);
      if (!kegiatan || kegiatan.lewat) throw new Error("Kegiatan sudah lewat, tidak bisa dibatalkan");

      // kehadiran yang sudah dicatat admin tidak boleh hilang karena peserta membatalkan
      const daftar = await t.satu(
        `select id_pendaftaran, kehadiran from pendaftaran_kegiatan where id_kegiatan = $1 and id_user = $2`,
        [kegiatanId, user.id]
      );
      if (!daftar) throw new Error("Kamu belum terdaftar di kegiatan ini");
      if (daftar.kehadiran !== "BELUM") throw new Error("Kehadiranmu sudah dicatat panitia, pendaftaran tidak bisa dibatalkan");

      await t.query(`delete from pendaftaran_kegiatan where id_pendaftaran = $1`, [daftar.id_pendaftaran]);
      // kuota kebuka lagi
      if (kegiatan.status === "PENUH") {
        await t.query(`update kegiatan set status = 'DIBUKA', updated_at = now() where id_kegiatan = $1`, [kegiatanId]);
      }
    });
  } catch (e) {
    return { pesan: e.message };
  }
  refresh();
}
