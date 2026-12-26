"use server";

import { redirect } from "next/navigation";
import { query, satu } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { gagal, pesanErrorDb, validasi } from "@/lib/validasi/umum";
import { laporanSchema } from "@/lib/validasi/laporan";

// id null = laporan baru
export async function simpanLaporan(id, _state, formData) {
  const user = await requireRole();
  const { data, pesan, nilai } = validasi(laporanSchema, formData);
  if (pesan) return { pesan, nilai };

  const kategori = await satu(`select 1 from kategori_pencemaran where id_kategori = $1 and is_active`, [data.kategoriId]);
  if (!kategori) return gagal("Kategori tidak ditemukan", formData);

  try {
    const isi = [data.kategoriId, data.judul, data.deskripsi, data.alamat, data.latitude, data.longitude, data.fotoUrl, data.anonim, user.id];
    if (id) {
      // laporan yang sudah diverifikasi tidak bisa diubah lagi
      const ubah = await satu(
        `update laporan_pencemaran set id_kategori = $1, judul = $2, deskripsi = $3, lokasi_teks = $4, latitude = $5, longitude = $6,
           foto_url = $7, is_anonim = $8, updated_at = now()
         where id_laporan = $10 and id_pelapor = $9 and status = 'MENUNGGU' returning id_laporan`,
        [...isi, id]
      );
      if (!ubah) return gagal("Data tidak ditemukan", formData);
    } else {
      await query(
        `insert into laporan_pencemaran (id_kategori, judul, deskripsi, lokasi_teks, latitude, longitude, foto_url, is_anonim, id_pelapor, updated_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, now())`,
        isi
      );
    }
  } catch (e) {
    return gagal(pesanErrorDb(e), formData);
  }
  redirect("/lapor");
}

export async function hapusLaporan(id) {
  const user = await requireRole();
  const hapus = await satu(
    `delete from laporan_pencemaran where id_laporan = $1 and id_pelapor = $2 and status = 'MENUNGGU' returning id_laporan`,
    [id, user.id]
  );
  if (!hapus) return { pesan: "Data tidak ditemukan" };
  redirect("/lapor");
}
