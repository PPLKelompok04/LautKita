"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { satu, transaksi } from "@/lib/db";
import { cekKode, kirimKode } from "@/lib/otp";
import { gagal, validasi } from "@/lib/validasi/umum";
import { emailSchema, resetPasswordSchema } from "@/lib/validasi/akun";

const SQL_AKUN = `select id_user as id, nama_lengkap as nama, email from users where email = $1 and is_active`;
const KODE_TIDAK_BERLAKU = { pesan: "Kode sudah kedaluwarsa. Tekan \"Kirim ulang kode\"." };

// Jawaban untuk email yang tidak terdaftar sama dengan yang terdaftar,
// supaya halaman ini tidak bisa dipakai menebak email siapa saja yang punya akun.
export async function mintaReset(_state, formData) {
  const { data, pesan, nilai } = validasi(emailSchema, formData);
  if (pesan) return { pesan, nilai };

  const user = await satu(SQL_AKUN, [data.email]);
  if (user) {
    const hasil = await kirimKode(user, "RESET");
    if (hasil && !hasil.pesan.startsWith("Tunggu")) return gagal(hasil.pesan, formData);
  }
  redirect(`/lupa-password/reset?email=${encodeURIComponent(data.email)}`);
}

export async function resetPassword(_state, formData) {
  const { data, pesan } = validasi(resetPasswordSchema, formData);
  if (pesan) return { pesan };

  const user = await satu(SQL_AKUN, [data.email]);
  if (!user) return KODE_TIDAK_BERLAKU;
  const cek = await cekKode(user.id, data.kode, "RESET");
  if (cek.pesan) return cek;

  const hash = await bcrypt.hash(data.passwordBaru, 10);
  await transaksi(async (t) => {
    // kode sampai ke email ini, jadi emailnya sekalian dianggap terverifikasi
    await t.query(
      `update users set password_hash = $2, email_terverifikasi = true, updated_at = now() where id_user = $1`,
      [user.id, hash]
    );
    await t.query(`delete from kode_otp where id_user = $1`, [user.id]);
  });
  redirect("/login?reset=1");
}

export async function kirimUlangReset(email) {
  const user = await satu(SQL_AKUN, [String(email ?? "").trim().toLowerCase()]);
  if (!user) return { ok: true };
  return (await kirimKode(user, "RESET")) ?? { ok: true };
}
