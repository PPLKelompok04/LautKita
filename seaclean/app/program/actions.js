"use server";

import { refresh } from "next/cache";
import { query, satu } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { DUPLIKAT, sudahLewat } from "@/lib/validasi/umum";

export async function gabungProgram(programId, _state, formData) {
  const user = await requireRole();
  const motivasi = String(formData.get("motivasi") ?? "").trim() || null;

  const program = await satu(
    `select status, batas_pendaftaran as "batasPendaftaran" from program where id_program = $1`,
    [programId]
  );
  if (!program || program.status !== "DIBUKA") return { pesan: "Pendaftaran program ini tidak dibuka" };
  // batas pendaftaran dihitung sampai akhir hari (23.59 WIB)
  if (sudahLewat(program.batasPendaftaran)) return { pesan: "Batas pendaftaran sudah lewat" };

  try {
    await query(
      `insert into peserta_program (id_program, id_user, motivasi, updated_at) values ($1, $2, $3, now())`,
      [programId, user.id, motivasi]
    );
  } catch (e) {
    if (e?.code === DUPLIKAT) return { pesan: "Kamu sudah mendaftar di program ini" };
    throw e;
  }
  refresh();
  return { ok: true };
}

// cuma bisa batal selama belum disetujui
export async function batalGabung(programId) {
  const user = await requireRole();
  const hapus = await query(
    `delete from peserta_program where id_program = $1 and id_user = $2 and status = 'MENUNGGU' returning id_peserta`,
    [programId, user.id]
  );
  if (!hapus.length) return { pesan: "Pendaftaran sudah diproses admin, tidak bisa dibatalkan" };
  refresh();
}
