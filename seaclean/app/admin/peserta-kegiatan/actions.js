"use server";

import { refresh } from "next/cache";
import { query } from "@/lib/db";
import { requireAkses } from "@/lib/auth";
import { pesanErrorDb } from "@/lib/validasi/umum";
import { LABEL_KEHADIRAN } from "@/lib/validasi/pendaftaranKegiatan";

export async function ubahKehadiran(id, kehadiran) {
  await requireAkses("/admin/peserta-kegiatan");
  if (!LABEL_KEHADIRAN[kehadiran]) return { pesan: "Status kehadiran tidak valid" };
  try {
    await query(`update pendaftaran_kegiatan set kehadiran = $2 where id_pendaftaran = $1`, [id, kehadiran]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}

export async function hapusPeserta(id) {
  await requireAkses("/admin/peserta-kegiatan");
  try {
    await query(`delete from pendaftaran_kegiatan where id_pendaftaran = $1`, [id]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}
