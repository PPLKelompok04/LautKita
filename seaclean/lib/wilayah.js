import { query } from "@/lib/db";

// Daftar wilayah untuk pilihan <select> di form (user, lokasi, kegiatan, rawan abrasi)
export function daftarWilayah() {
  return query(`select id_wilayah as id, nama_wilayah as nama, provinsi from wilayah order by provinsi, nama_wilayah`);
}

// Ubah daftar wilayah jadi opsi untuk komponen <Select>
export function opsiWilayah(daftar) {
  return Object.fromEntries(daftar.map((w) => [w.id, `${w.nama}, ${w.provinsi}`]));
}
