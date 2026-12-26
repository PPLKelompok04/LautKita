"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { query } from "@/lib/db";
import { requireAkses } from "@/lib/auth";
import { gagal, pesanErrorDb, validasi } from "@/lib/validasi/umum";
import { rawanAbrasiSchema } from "@/lib/validasi/rawanAbrasi";

export async function simpanRawanAbrasi(id, _state, formData) {
  await requireAkses("/admin/rawan-abrasi");
  const { data, pesan, nilai } = validasi(rawanAbrasiSchema, formData);
  if (pesan) return { pesan, nilai };

  try {
    const isi = [
      data.nama, data.wilayahId, data.latitude, data.longitude, data.tingkatKerawanan, data.panjangGarisPantaiM,
      data.lajuAbrasiMPerTahun, data.tanggalPendataan, data.keterangan, data.fotoUrl, data.dokumenUrl,
    ];
    if (id) {
      await query(
        `update rawan_abrasi set nama_titik = $2, id_wilayah = $3, latitude = $4, longitude = $5, tingkat_kerawanan = $6,
           panjang_garis_pantai_m = $7, laju_abrasi_m_per_tahun = $8, tanggal_pendataan = $9, keterangan = $10,
           foto_url = $11, dokumen_url = $12, updated_at = now()
         where id_abrasi = $1`,
        [id, ...isi]
      );
    } else {
      await query(
        `insert into rawan_abrasi (nama_titik, id_wilayah, latitude, longitude, tingkat_kerawanan, panjang_garis_pantai_m,
           laju_abrasi_m_per_tahun, tanggal_pendataan, keterangan, foto_url, dokumen_url, updated_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, now())`,
        isi
      );
    }
  } catch (e) {
    return gagal(pesanErrorDb(e), formData);
  }
  redirect("/admin/rawan-abrasi");
}

export async function hapusRawanAbrasi(id) {
  await requireAkses("/admin/rawan-abrasi");
  try {
    await query(`delete from rawan_abrasi where id_abrasi = $1`, [id]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}
