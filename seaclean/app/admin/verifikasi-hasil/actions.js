"use server";

import { redirect } from "next/navigation";
import { transaksi } from "@/lib/db";
import { requireAkses } from "@/lib/auth";
import { kirimNotifikasi } from "@/lib/notifikasi";
import { gagal, validasi } from "@/lib/validasi/umum";
import { LABEL_KEPUTUSAN_HASIL, verifikasiHasilSchema } from "@/lib/validasi/verifikasiHasil";

const SUDAH = "Catatan ini sudah diverifikasi";

export async function verifikasiHasil(monitoringId, _state, formData) {
  const user = await requireAkses("/admin/verifikasi-hasil");
  const { data, pesan, nilai } = validasi(verifikasiHasilSchema, formData);
  if (pesan) return { pesan, nilai };

  try {
    await transaksi(async (t) => {
      const m = await t.satu(
        `update monitoring_budidaya mb set status = $2, updated_at = now() where id_monitoring = $1 and status = 'MENUNGGU'
         returning id_monitoring as id, id_pencatat as "pencatatId",
           (select nama_program from program p where p.id_program = mb.id_program) as "namaProgram"`,
        [monitoringId, data.keputusan]
      );
      if (!m) throw new Error(SUDAH);
      await t.query(
        `insert into verifikasi_hasil (id_monitoring, id_verifikator, keputusan, catatan) values ($1, $2, $3, $4)`,
        [monitoringId, user.id, data.keputusan, data.catatan]
      );
      await kirimNotifikasi(
        {
          userId: m.pencatatId,
          judul: `Hasil monitoring: ${LABEL_KEPUTUSAN_HASIL[data.keputusan].toLowerCase()}`,
          isi: `${m.namaProgram}. Catatan: ${data.catatan}`,
          tautan: data.keputusan === "REVISI" ? `/monitoring/${m.id}` : "/monitoring",
        },
        t
      );
    });
  } catch (e) {
    if (e?.message === SUDAH) return gagal(SUDAH, formData);
    throw e;
  }
  redirect("/admin/verifikasi-hasil");
}
