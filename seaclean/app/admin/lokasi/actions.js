"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { query, satu } from "@/lib/db";
import { requireAkses } from "@/lib/auth";
import { gagal, pesanErrorDb, validasi } from "@/lib/validasi/umum";
import { lokasiFormSchema, zonaSchema } from "@/lib/validasi/lokasi";

// id = null untuk tambah, angka untuk edit
export async function simpanLokasi(id, _state, formData) {
  await requireAkses("/admin/lokasi");
  const { data, pesan, nilai } = validasi(lokasiFormSchema, formData);
  if (pesan) return { pesan, nilai };

  try {
    const w = await satu(`select latitude, longitude from wilayah where id_wilayah = $1`, [data.wilayahId]);
    if (w?.latitude == null || w?.longitude == null) {
      return gagal("Wilayah ini belum punya titik di peta, atur dulu di menu Wilayah", formData);
    }
    const isi = [data.nama, data.ekosistem, data.wilayahId, data.deskripsi, w.latitude, w.longitude, data.fotoUrl];
    if (id) {
      await query(
        `update lokasi_budidaya set nama_lokasi = $2, jenis_budidaya = $3, id_wilayah = $4, deskripsi = $5,
           latitude = $6, longitude = $7, foto_url = $8, updated_at = now()
         where id_lokasi = $1`,
        [id, ...isi]
      );
    } else {
      await query(
        `insert into lokasi_budidaya (nama_lokasi, jenis_budidaya, id_wilayah, deskripsi, latitude, longitude, foto_url, updated_at)
         values ($1, $2, $3, $4, $5, $6, $7, now())`,
        isi
      );
    }
  } catch (e) {
    return gagal(pesanErrorDb(e), formData);
  }
  redirect("/admin/lokasi");
}

export async function hapusLokasi(id) {
  await requireAkses("/admin/lokasi");
  try {
    // zona ikut terhapus (on delete cascade)
    await query(`delete from lokasi_budidaya where id_lokasi = $1`, [id]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}

// zonaId = null untuk tambah zona baru di lokasi `lokasiId`
export async function simpanZona(lokasiId, zonaId, _state, formData) {
  await requireAkses("/admin/lokasi");
  const { data, pesan, nilai } = validasi(zonaSchema, formData);
  if (pesan) return { pesan, nilai };

  try {
    const isi = [lokasiId, data.nama, data.luasM2, data.keterangan];
    if (zonaId) {
      await query(
        `update zona set nama_zona = $2, luas_m2 = $3, keterangan = $4 where id_lokasi = $1 and id_zona = $5`,
        [...isi, zonaId]
      );
    } else {
      await query(`insert into zona (id_lokasi, nama_zona, luas_m2, keterangan) values ($1, $2, $3, $4)`, isi);
    }
  } catch (e) {
    return gagal(pesanErrorDb(e), formData);
  }
  refresh();
  return { ok: true };
}

export async function hapusZona(lokasiId, zonaId) {
  await requireAkses("/admin/lokasi");
  try {
    await query(`delete from zona where id_zona = $1 and id_lokasi = $2`, [zonaId, lokasiId]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}
