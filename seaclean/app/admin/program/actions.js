"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { query, satu } from "@/lib/db";
import { requireAkses } from "@/lib/auth";
import { MASIH_DIPAKAI, gagal, pesanErrorDb, validasi } from "@/lib/validasi/umum";
import { programSchema } from "@/lib/validasi/program";
import { LABEL_EKOSISTEM } from "@/lib/validasi/lokasi";

export async function simpanProgram(id, _state, formData) {
  await requireAkses("/admin/program");
  const { data, pesan, nilai } = validasi(programSchema, formData);
  if (pesan) return { pesan, nilai };

  // jenis budidaya ikut spesies
  const [spesies, lokasi] = await Promise.all([
    satu(`select golongan as ekosistem from spesies where id_spesies = $1`, [data.spesiesId]),
    satu(`select jenis_budidaya as ekosistem from lokasi_budidaya where id_lokasi = $1`, [data.lokasiId]),
  ]);
  if (!spesies) return gagal("Spesies yang dipilih tidak ditemukan", formData);
  if (!lokasi) return gagal("Lokasi yang dipilih tidak ditemukan", formData);
  // mis. bibit mangrove tidak bisa ditanam di lokasi terumbu karang
  if (lokasi.ekosistem !== spesies.ekosistem) {
    return gagal(
      `Ekosistem lokasi (${LABEL_EKOSISTEM[lokasi.ekosistem]}) tidak cocok dengan spesies (${LABEL_EKOSISTEM[spesies.ekosistem]}). Pilih lokasi atau spesies yang sesuai.`,
      formData
    );
  }
  const isi = [
    data.nama, data.penyelenggara, spesies.ekosistem, data.lokasiId, data.spesiesId, data.deskripsi, data.tanggalMulai,
    data.tanggalSelesai, data.batasPendaftaran, data.waktuPenanaman, data.kuotaPeserta, data.targetBibit, data.pendamping,
    data.monitoring, data.persyaratan, data.status, data.fotoUrl, data.dokumenUrl,
  ];

  let program;
  try {
    program = id
      ? await satu(
          `update program set nama_program = $2, penyelenggara = $3, jenis_budidaya = $4, id_lokasi = $5, id_spesies = $6,
             deskripsi = $7, tanggal_mulai = $8, tanggal_selesai = $9, batas_pendaftaran = $10, waktu_penanaman = $11,
             kuota_peserta = $12, target_bibit = $13, pendamping = $14, monitoring = $15, persyaratan = $16, status = $17,
             foto_url = $18, dokumen_url = $19, updated_at = now()
           where id_program = $1 returning id_program as id`,
          [id, ...isi]
        )
      : await satu(
          `insert into program (nama_program, penyelenggara, jenis_budidaya, id_lokasi, id_spesies, deskripsi, tanggal_mulai,
             tanggal_selesai, batas_pendaftaran, waktu_penanaman, kuota_peserta, target_bibit, pendamping, monitoring,
             persyaratan, status, foto_url, dokumen_url, updated_at)
           values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, now())
           returning id_program as id`,
          isi
        );
  } catch (e) {
    if (e?.code === MASIH_DIPAKAI) return gagal("Lokasi yang dipilih tidak ditemukan", formData);
    return gagal(pesanErrorDb(e), formData);
  }
  if (!program) return gagal("Data tidak ditemukan", formData);
  redirect(`/admin/program?pilih=${program.id}`);
}

// cuma draf yang bisa dihapus
export async function hapusProgram(id) {
  await requireAkses("/admin/program");
  const program = await satu(`select status from program where id_program = $1`, [id]);
  if (program && program.status !== "DRAF") {
    return { pesan: "Hanya program berstatus Draf yang bisa dihapus. Program lain cukup diubah statusnya jadi Selesai." };
  }
  try {
    await query(`delete from program where id_program = $1`, [id]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  redirect("/admin/program");
}
