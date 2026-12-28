import { query } from "@/lib/db";

// Kategori pencemaran aktif (PBI-07) untuk dipilih di form laporan (PBI-09),
// lengkap dengan ikon dan deskripsi supaya pelapor yakin kategorinya benar
export function daftarKategoriAktif() {
  return query(
    `select id_kategori as id, nama_kategori as nama, ikon_url as "ikonUrl", deskripsi
     from kategori_pencemaran where is_active order by nama_kategori`
  );
}
