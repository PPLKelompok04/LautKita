"use server";

import { redirect } from "next/navigation";
import { transaksi } from "@/lib/db";
import { requireAkses } from "@/lib/auth";
import { kirimNotifikasi } from "@/lib/notifikasi";
import { kode } from "@/components/admin/Halaman";
import { DUPLIKAT, gagal, validasi } from "@/lib/validasi/umum";
import { verifikasiSchema } from "@/lib/validasi/verifikasiLaporan";

const SUDAH = "Laporan ini sudah diverifikasi";

export async function verifikasiLaporan(laporanId, _state, formData) {
  const user = await requireAkses("/admin/verifikasi-laporan");
  const { data, pesan, nilai } = validasi(verifikasiSchema, formData);
  if (pesan) return { pesan, nilai };

  try {
    await transaksi(async (t) => {
      // gagal kalau laporan sudah diverifikasi orang lain duluan
      const laporan = await t.satu(
        `update laporan_pencemaran set status = $2, updated_at = now() where id_laporan = $1 and status = 'MENUNGGU'
         returning id_laporan as id, id_pelapor as "pelaporId", judul`,
        [laporanId, data.keputusan]
      );
      if (!laporan) throw new Error(SUDAH);
      await t.query(
        `insert into verifikasi_laporan (id_laporan, id_verifikator, keputusan, catatan_verifikator) values ($1, $2, $3, $4)`,
        [laporanId, user.id, data.keputusan, data.catatan]
      );
      await kirimNotifikasi(
        {
          userId: laporan.pelaporId,
          judul: data.keputusan === "VALID" ? "Laporanmu dinyatakan valid" : "Laporanmu ditolak",
          isi: `${kode("LP", laporan.id)} ${laporan.judul}. Catatan: ${data.catatan}`,
          tautan: `/lapor/${laporan.id}`,
        },
        t
      );
    });
  } catch (e) {
    if (e?.message === SUDAH || e?.code === DUPLIKAT) return gagal(SUDAH, formData);
    throw e;
  }
  redirect("/admin/verifikasi-laporan");
}
