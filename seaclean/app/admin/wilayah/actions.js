"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { query } from "@/lib/db";
import { requireAkses } from "@/lib/auth";
import { DUPLIKAT, gagal, pesanErrorDb, validasi } from "@/lib/validasi/umum";
import { wilayahSchema } from "@/lib/validasi/wilayah";

export async function simpanWilayah(id, _state, formData) {
  await requireAkses("/admin/wilayah");
  const { data, pesan, nilai } = validasi(wilayahSchema, formData);
  if (pesan) return { pesan, nilai };

  try {
    const isi = [data.nama, data.kabupatenKota, data.provinsi, data.latitude, data.longitude];
    if (id) {
      await query(
        `update wilayah set nama_wilayah = $2, kabupaten_kota = $3, provinsi = $4, latitude = $5, longitude = $6
         where id_wilayah = $1`,
        [id, ...isi]
      );
      // lokasi budidaya di wilayah ini ikut titik barunya
      await query(
        `update lokasi_budidaya set latitude = $2, longitude = $3, updated_at = now()
         where id_wilayah = $1 and $2::float8 is not null and $3::float8 is not null`,
        [id, data.latitude, data.longitude]
      );
    } else {
      await query(
        `insert into wilayah (nama_wilayah, kabupaten_kota, provinsi, latitude, longitude) values ($1, $2, $3, $4, $5)`,
        isi
      );
    }
  } catch (e) {
    if (e?.code === DUPLIKAT) return gagal("Wilayah dengan nama dan provinsi yang sama sudah ada", formData);
    return gagal(pesanErrorDb(e), formData);
  }
  redirect("/admin/wilayah");
}

// Data yang memakai wilayah ini tidak ikut terhapus, kolom wilayahnya jadi kosong
export async function hapusWilayah(id) {
  await requireAkses("/admin/wilayah");
  try {
    await query(`delete from wilayah where id_wilayah = $1`, [id]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}
