"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { query, satu } from "@/lib/db";
import { requireAkses } from "@/lib/auth";
import { DUPLIKAT, MASIH_DIPAKAI, gagal, pesanErrorDb, validasi } from "@/lib/validasi/umum";
import { bibitSchema, spesiesSchema } from "@/lib/validasi/spesies";

export async function simpanSpesies(id, _state, formData) {
  await requireAkses("/admin/spesies");
  const { data, pesan, nilai } = validasi(spesiesSchema, formData);
  if (pesan) return { pesan, nilai };

  let spesies;
  try {
    const isi = [
      data.namaLokal, data.namaIlmiah, data.ekosistem, data.aktif, data.statusKonservasi, data.deskripsi, data.umurBibit,
      data.substrat, data.salinitas, data.kondisiPerairan, data.caraMenanam, data.fotoUrl, data.dokumenUrl,
    ];
    spesies = id
      ? await satu(
          `update spesies set nama_lokal = $2, nama_ilmiah = $3, golongan = $4, is_active = $5, status_konservasi = $6,
             deskripsi = $7, umur_bibit = $8, substrat = $9, salinitas = $10, kondisi_perairan = $11, cara_menanam = $12,
             foto_url = $13, dokumen_url = $14, updated_at = now()
           where id_spesies = $1 returning id_spesies as id`,
          [id, ...isi]
        )
      : await satu(
          `insert into spesies (nama_lokal, nama_ilmiah, golongan, is_active, status_konservasi, deskripsi, umur_bibit,
             substrat, salinitas, kondisi_perairan, cara_menanam, foto_url, dokumen_url, updated_at)
           values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, now()) returning id_spesies as id`,
          isi
        );
  } catch (e) {
    if (e?.code === DUPLIKAT) return gagal("Nama ilmiah sudah dipakai spesies lain", formData);
    return gagal(pesanErrorDb(e), formData);
  }
  if (!spesies) return gagal("Data tidak ditemukan", formData);
  // balik ke spesies yang barusan disimpan
  redirect(`/admin/spesies?pilih=${spesies.id}`);
}

export async function hapusSpesies(id) {
  await requireAkses("/admin/spesies");
  try {
    await query(`delete from spesies where id_spesies = $1`, [id]);
  } catch (e) {
    if (e?.code === MASIH_DIPAKAI) return { pesan: "Spesies masih dipakai program budidaya. Ubah status katalog jadi Nonaktif saja." };
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}

export async function simpanBibit(spesiesId, bibitId, _state, formData) {
  await requireAkses("/admin/spesies");
  const { data, pesan, nilai } = validasi(bibitSchema, formData);
  if (pesan) return { pesan, nilai };

  try {
    const isi = [spesiesId, data.nama, data.sumber, data.stok, data.satuan, data.keterangan];
    if (bibitId) {
      await query(
        `update bibit set nama_bibit = $2, sumber = $3, stok = $4, satuan = $5, keterangan = $6, updated_at = now()
         where id_spesies = $1 and id_bibit = $7`,
        [...isi, bibitId]
      );
    } else {
      await query(
        `insert into bibit (id_spesies, nama_bibit, sumber, stok, satuan, keterangan, updated_at)
         values ($1, $2, $3, $4, $5, $6, now())`,
        isi
      );
    }
  } catch (e) {
    return gagal(pesanErrorDb(e), formData);
  }
  refresh();
  return { ok: true };
}

export async function hapusBibit(spesiesId, bibitId) {
  await requireAkses("/admin/spesies");
  try {
    await query(`delete from bibit where id_spesies = $1 and id_bibit = $2`, [spesiesId, bibitId]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}
