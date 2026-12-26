"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { query } from "@/lib/db";
import { requireAkses } from "@/lib/auth";
import { gagal, pesanErrorDb, validasi } from "@/lib/validasi/umum";
import { kegiatanSchema } from "@/lib/validasi/kegiatan";

export async function simpanKegiatan(id, _state, formData) {
  await requireAkses("/admin/kegiatan");
  const { data, pesan, nilai } = validasi(kegiatanSchema, formData);
  if (pesan) return { pesan, nilai };

  try {
    const isi = [
      data.judul, data.jenis, data.deskripsi, data.tanggal, data.wilayahId, data.namaLokasi,
      data.latitude, data.longitude, data.kuota, data.status, data.fotoUrl,
    ];
    if (id) {
      await query(
        `update kegiatan set judul = $2, jenis = $3, deskripsi = $4, tanggal_mulai = $5, id_wilayah = $6, lokasi_teks = $7,
           latitude = $8, longitude = $9, kuota = $10, status = $11, foto_url = $12, updated_at = now()
         where id_kegiatan = $1`,
        [id, ...isi]
      );
    } else {
      await query(
        `insert into kegiatan (judul, jenis, deskripsi, tanggal_mulai, id_wilayah, lokasi_teks, latitude, longitude, kuota, status,
           foto_url, updated_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, now())`,
        isi
      );
    }
  } catch (e) {
    return gagal(pesanErrorDb(e), formData);
  }
  redirect("/admin/kegiatan");
}

export async function hapusKegiatan(id) {
  await requireAkses("/admin/kegiatan");
  try {
    // pendaftar ikut terhapus (on delete cascade)
    await query(`delete from kegiatan where id_kegiatan = $1`, [id]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}
