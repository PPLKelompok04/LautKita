import { query } from "@/lib/db";

// Daftar lokasi budidaya (PBI-02) untuk dipilih di form lain yang butuh titik koordinat
export function daftarLokasiBudidaya() {
  return query(
    `select l.id_lokasi as id, l.nama_lokasi as nama, w.nama_wilayah as wilayah, l.latitude, l.longitude
     from lokasi_budidaya l left join wilayah w on w.id_wilayah = l.id_wilayah
     order by l.nama_lokasi`
  );
}
