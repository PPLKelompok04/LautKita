"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { query, satu, transaksi } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { cekKode, kirimKode } from "@/lib/otp";
import { DUPLIKAT, gagal, pesanErrorDb, validasi } from "@/lib/validasi/umum";
import { emailSchema, gantiPasswordSchema, kodeSchema, profilSchema } from "@/lib/validasi/akun";

// Semua aksi di sini hanya mengubah akun milik user yang sedang login.

export async function simpanProfil(_state, formData) {
  const user = await requireRole();
  const { data, pesan, nilai } = validasi(profilSchema, formData);
  if (pesan) return { pesan, nilai };

  try {
    await query(
      `update users set nama_lengkap = $2, no_telepon = $3, id_wilayah = $4, foto_url = $5, updated_at = now()
       where id_user = $1`,
      [user.id, data.nama, data.noTelepon, data.wilayahId, data.fotoUrl]
    );
  } catch (e) {
    return gagal(pesanErrorDb(e), formData);
  }
  refresh();
  return { ok: "Profil berhasil disimpan" };
}

export async function gantiPassword(_state, formData) {
  const user = await requireRole();
  const { data, pesan } = validasi(gantiPasswordSchema, formData);
  if (pesan) return { pesan };
  if (!(await bcrypt.compare(data.passwordLama, user.passwordHash))) return { pesan: "Password lama salah" };

  await query(`update users set password_hash = $2, updated_at = now() where id_user = $1`, [
    user.id,
    await bcrypt.hash(data.passwordBaru, 10),
  ]);
  return { ok: "Password berhasil diganti" };
}

// Langkah 1 ganti email: kirim kode ke email baru. Email lama tetap dipakai sampai kode dikonfirmasi.
export async function mintaGantiEmail(_state, formData) {
  const user = await requireRole();
  const { data, pesan, nilai } = validasi(emailSchema, formData);
  if (pesan) return { pesan, nilai };
  if (data.email === user.email) return gagal("Email baru sama dengan email sekarang", formData);
  if (await satu(`select 1 from users where email = $1`, [data.email])) return gagal("Email ini sudah dipakai akun lain", formData);

  // kirim dulu baru simpan, supaya kode lama tidak bisa dipakai untuk email yang berbeda
  const hasil = await kirimKode(user, "EMAIL", data.email);
  if (hasil) return gagal(hasil.pesan, formData);
  await query(`update users set email_baru = $2 where id_user = $1`, [user.id, data.email]);
  refresh();
  return {};
}

// Langkah 2: kode benar -> email baru dipakai
export async function konfirmasiEmail(_state, formData) {
  const user = await requireRole();
  const { data, pesan } = validasi(kodeSchema, formData);
  if (pesan) return { pesan };
  const akun = await satu(`select email_baru as "emailBaru" from users where id_user = $1`, [user.id]);
  if (!akun?.emailBaru) return { pesan: "Tidak ada permintaan ganti email" };

  const cek = await cekKode(user.id, data.kode, "EMAIL");
  if (cek.pesan) return cek;

  try {
    await transaksi(async (t) => {
      await t.query(
        `update users set email = email_baru, email_baru = null, email_terverifikasi = true, updated_at = now()
         where id_user = $1`,
        [user.id]
      );
      await t.query(`delete from kode_otp where id_user = $1`, [user.id]);
    });
  } catch (e) {
    if (e?.code === DUPLIKAT) return { pesan: "Email ini sudah dipakai akun lain" };
    return { pesan: pesanErrorDb(e) };
  }
  redirect("/profil?email=diganti");
}

export async function kirimUlangKodeEmail() {
  const user = await requireRole();
  const akun = await satu(`select email_baru as "emailBaru" from users where id_user = $1`, [user.id]);
  if (!akun?.emailBaru) return { pesan: "Tidak ada permintaan ganti email" };
  return (await kirimKode(user, "EMAIL", akun.emailBaru)) ?? { ok: true };
}

export async function batalGantiEmail() {
  const user = await requireRole();
  await transaksi(async (t) => {
    await t.query(`update users set email_baru = null where id_user = $1`, [user.id]);
    await t.query(`delete from kode_otp where id_user = $1 and tujuan = 'EMAIL'`, [user.id]);
  });
  refresh();
}
