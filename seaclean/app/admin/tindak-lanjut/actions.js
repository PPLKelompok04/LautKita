"use server";

import { redirect } from "next/navigation";
import { satu, transaksi } from "@/lib/db";
import { requireAkses, requireRole } from "@/lib/auth";
import { kirimNotifikasi } from "@/lib/notifikasi";
import { kode } from "@/components/admin/Halaman";
import { DUPLIKAT, gagal, validasi } from "@/lib/validasi/umum";
import { penangananSchema, penugasanSchema } from "@/lib/validasi/tindakLanjut";

const SUDAH_DITUGASKAN = "Laporan ini sudah ditugaskan atau belum valid";
const BUKAN_MILIKMU = "Tugas ini sudah selesai atau bukan milikmu";

export async function tugaskanPetugas(laporanId, _state, formData) {
  await requireRole("ADMIN");
  const { data, pesan, nilai } = validasi(penugasanSchema, formData);
  if (pesan) return { pesan, nilai };

  const petugas = await satu(
    `select u.id_user as id from users u join roles r on r.id_role = u.id_role
     where u.id_user = $1 and u.is_active and r.kode_role = 'PETUGAS'`,
    [data.petugasId]
  );
  if (!petugas) return gagal("Petugas tidak ditemukan atau tidak aktif", formData);

  try {
    await transaksi(async (t) => {
      // hanya laporan yang sudah valid
      const laporan = await t.satu(
        `update laporan_pencemaran set status = 'DITINDAKLANJUTI', updated_at = now() where id_laporan = $1 and status = 'VALID'
         returning id_laporan as id, id_pelapor as "pelaporId", judul`,
        [laporanId]
      );
      if (!laporan) throw new Error(SUDAH_DITUGASKAN);
      await t.query(
        `insert into tindak_lanjut (id_laporan, id_petugas, instruksi, updated_at) values ($1, $2, $3, now())`,
        [laporanId, petugas.id, data.instruksi]
      );
      const label = `${kode("LP", laporan.id)} ${laporan.judul}`;
      await kirimNotifikasi(
        { userId: petugas.id, judul: "Tugas tindak lanjut baru", isi: label, tautan: `/admin/tindak-lanjut/${laporan.id}` },
        t
      );
      await kirimNotifikasi(
        { userId: laporan.pelaporId, judul: "Laporanmu sedang ditindaklanjuti", isi: label, tautan: `/lapor/${laporan.id}` },
        t
      );
    });
  } catch (e) {
    if (e?.message === SUDAH_DITUGASKAN || e?.code === DUPLIKAT) return gagal(SUDAH_DITUGASKAN, formData);
    throw e;
  }
  redirect("/admin/tindak-lanjut");
}

export async function selesaikanTindakLanjut(laporanId, _state, formData) {
  const user = await requireAkses("/admin/tindak-lanjut");
  const { data, pesan, nilai } = validasi(penangananSchema, formData);
  if (pesan) return { pesan, nilai };

  try {
    await transaksi(async (t) => {
      // petugas hanya bisa menyelesaikan tugasnya sendiri
      const tugas = await t.satu(
        `update tindak_lanjut set catatan_penanganan = $2, bukti_url = $3, status = 'SELESAI', selesai_at = now(), updated_at = now()
         where id_laporan = $1 and status = 'DITUGASKAN' and ($4 or id_petugas = $5) returning id_tindak_lanjut`,
        [laporanId, data.catatanPenanganan, data.buktiUrl, user.role.kode === "ADMIN", user.id]
      );
      if (!tugas) throw new Error(BUKAN_MILIKMU);
      const laporan = await t.satu(
        `update laporan_pencemaran set status = 'SELESAI', updated_at = now() where id_laporan = $1
         returning id_laporan as id, id_pelapor as "pelaporId", judul`,
        [laporanId]
      );
      await kirimNotifikasi(
        {
          userId: laporan.pelaporId,
          judul: "Laporanmu sudah selesai ditangani",
          isi: `${kode("LP", laporan.id)} ${laporan.judul}. ${data.catatanPenanganan}`,
          tautan: `/lapor/${laporan.id}`,
        },
        t
      );
    });
  } catch (e) {
    if (e?.message === BUKAN_MILIKMU) return gagal(BUKAN_MILIKMU, formData);
    throw e;
  }
  redirect("/admin/tindak-lanjut");
}
