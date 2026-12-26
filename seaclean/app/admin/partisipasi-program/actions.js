"use server";

import { refresh } from "next/cache";
import { transaksi } from "@/lib/db";
import { requireAkses } from "@/lib/auth";
import { kirimNotifikasi } from "@/lib/notifikasi";

export async function putuskanPeserta(id, setuju, catatan) {
  await requireAkses("/admin/partisipasi-program");
  catatan = String(catatan ?? "").trim() || null;
  if (!setuju && !catatan) return { pesan: "Isi alasan penolakan dulu" };

  try {
    await transaksi(async (t) => {
      const peserta = await t.satu(
        `select pp.id_user as "userId", pp.id_program as "programId", pp.status from peserta_program pp where pp.id_peserta = $1`,
        [id]
      );
      if (!peserta) throw new Error("Pendaftaran ini sudah diproses");
      // kunci baris program supaya dua admin tidak bisa menyetujui melebihi kuota bersamaan
      const program = await t.satu(
        `select nama_program as nama, kuota_peserta as "kuotaPeserta" from program where id_program = $1 for update`,
        [peserta.programId]
      );
      const ubah = await t.satu(
        `update peserta_program set status = $2, catatan_admin = $3, updated_at = now()
         where id_peserta = $1 and status = 'MENUNGGU' returning id_peserta`,
        [id, setuju ? "DISETUJUI" : "DITOLAK", catatan]
      );
      if (!ubah) throw new Error("Pendaftaran ini sudah diproses");

      if (setuju) {
        const { terisi } = await t.satu(
          `select count(*) as terisi from peserta_program where id_program = $1 and status = 'DISETUJUI'`,
          [peserta.programId]
        );
        if (terisi > program.kuotaPeserta) throw new Error("Kuota peserta program sudah penuh");
      }
      await kirimNotifikasi(
        {
          userId: peserta.userId,
          judul: setuju ? "Kamu diterima di program budidaya" : "Pendaftaran program ditolak",
          isi: setuju ? `${program.nama}. Sekarang kamu bisa mencatat monitoring.` : `${program.nama}. Alasan: ${catatan}`,
          tautan: "/program",
        },
        t
      );
    });
  } catch (e) {
    return { pesan: e.message };
  }
  refresh();
}
