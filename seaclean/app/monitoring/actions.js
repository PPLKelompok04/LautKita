"use server";

import { redirect } from "next/navigation";
import { query, satu } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { gagal, pesanErrorDb, validasi } from "@/lib/validasi/umum";
import { monitoringSchema } from "@/lib/validasi/monitoring";

// peserta yang disetujui, admin, atau petugas
async function bolehCatat(user, programId) {
  if (["ADMIN", "PETUGAS"].includes(user.role.kode)) return true;
  const peserta = await satu(
    `select 1 from peserta_program where id_program = $1 and id_user = $2 and status = 'DISETUJUI'`,
    [programId, user.id]
  );
  return Boolean(peserta);
}

export async function simpanMonitoring(id, _state, formData) {
  const user = await requireRole();
  const { data, pesan, nilai } = validasi(monitoringSchema, formData);
  if (pesan) return { pesan, nilai };
  if (!(await bolehCatat(user, data.programId))) return gagal("Kamu belum terdaftar sebagai peserta program ini", formData);

  try {
    const isi = [data.programId, data.jenis, data.tanggal, data.jumlahDitanam, data.jumlahHidup, data.catatan, data.fotoUrl, user.id];
    if (id) {
      // catatan yang direvisi dikirim ulang ke verifikator
      const ubah = await satu(
        `update monitoring_budidaya set id_program = $1, jenis = $2, tanggal_catat = $3, jumlah_ditanam = $4, jumlah_hidup = $5,
           catatan = $6, foto_url = $7, status = 'MENUNGGU', updated_at = now()
         where id_monitoring = $9 and id_pencatat = $8 and status in ('MENUNGGU', 'REVISI') returning id_monitoring`,
        [...isi, id]
      );
      if (!ubah) return gagal("Data tidak ditemukan", formData);
    } else {
      await query(
        `insert into monitoring_budidaya (id_program, jenis, tanggal_catat, jumlah_ditanam, jumlah_hidup, catatan, foto_url, id_pencatat, updated_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, now())`,
        isi
      );
    }
  } catch (e) {
    return gagal(pesanErrorDb(e), formData);
  }
  redirect("/monitoring");
}

export async function hapusMonitoring(id) {
  const user = await requireRole();
  const hapus = await satu(
    `delete from monitoring_budidaya where id_monitoring = $1 and id_pencatat = $2 and status in ('MENUNGGU', 'REVISI') returning id_monitoring`,
    [id, user.id]
  );
  if (!hapus) return { pesan: "Data tidak ditemukan" };
  redirect("/monitoring");
}
