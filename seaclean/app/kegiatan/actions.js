"use server";

import { refresh } from "next/cache";
import { transaksi } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { DUPLIKAT } from "@/lib/validasi/umum";

// baris kegiatan dikunci (for update) supaya pendaftar yang datang bersamaan antre satu per satu
const KEGIATAN_TERKUNCI = `select status, tanggal_mulai < (now() at time zone 'utc') as lewat
  from kegiatan where id_kegiatan = $1 for update`;

export async function daftarKegiatan(kegiatanId) {
  const user = await requireRole();
  try {
    await transaksi(async (t) => {
      const kegiatan = await t.satu(KEGIATAN_TERKUNCI, [kegiatanId]);
      if (!kegiatan || kegiatan.status !== "DIBUKA" || kegiatan.lewat) throw new Error("Pendaftaran kegiatan ini sudah ditutup");
      await t.query(`insert into pendaftaran_kegiatan (id_kegiatan, id_user) values ($1, $2)`, [kegiatanId, user.id]);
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
    });
  } catch (e) {
    return { pesan: e.message };
  }
  refresh();
}
