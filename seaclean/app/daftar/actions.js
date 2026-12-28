"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { satu, transaksi } from "@/lib/db";
import { cekKode, kirimKode } from "@/lib/otp";
import { gagal, validasi } from "@/lib/validasi/umum";
import { daftarSchema, otpSchema } from "@/lib/validasi/daftar";

const SQL_USER = `select id_user as id, nama_lengkap as nama, email, email_terverifikasi as "emailTerverifikasi" from users`;

// Buat akun (atau perbarui akun yang belum diverifikasi) dengan role tertentu, lalu kirim kode OTP.
async function buatAkunBaru(data, kodeRole, formData) {
  const role = await satu(`select id_role as id from roles where kode_role = $1`, [kodeRole]);
  if (!role) return gagal(`Pendaftaran belum bisa dipakai: role ${kodeRole} belum ada. Hubungi admin.`, formData);

  const passwordHash = await bcrypt.hash(data.password, 10);
  const lama = await satu(`${SQL_USER} where email = $1`, [data.email]);
  if (lama?.emailTerverifikasi) return gagal("Email ini sudah terdaftar. Silakan masuk.", formData);

  const wilayahId = data.wilayahId ?? null;
  const user = lama
    ? await satu(
        `update users set nama_lengkap = $2, password_hash = $3, id_wilayah = $4, id_role = $5, updated_at = now()
         where id_user = $1 returning id_user as id, nama_lengkap as nama, email`,
        [lama.id, data.nama, passwordHash, wilayahId, role.id]
      )
    : await satu(
        `insert into users (nama_lengkap, email, password_hash, id_wilayah, id_role, email_terverifikasi, updated_at)
         values ($1, $2, $3, $4, $5, false, now()) returning id_user as id, nama_lengkap as nama, email`,
        [data.nama, data.email, passwordHash, wilayahId, role.id]
      );

  const hasil = await kirimKode(user);
  if (hasil && !hasil.pesan.startsWith("Tunggu")) return gagal(hasil.pesan, formData);
  redirect(`/daftar/verifikasi?email=${encodeURIComponent(user.email)}`);
}

// Daftar akun baru. Akun selalu ber-role Relawan dan belum bisa login sebelum email diverifikasi.
export async function daftarAkun(_state, formData) {
  const { data, pesan, nilai } = validasi(daftarSchema, formData);
  if (pesan) return { pesan, nilai };
  return buatAkunBaru(data, "RELAWAN", formData);
}

export async function verifikasiKode(_state, formData) {
  const { data, pesan } = validasi(otpSchema, formData);
  if (pesan) return { pesan };

  const user = await satu(`${SQL_USER} where email = $1`, [data.email]);
  if (!user) return { pesan: "Akun tidak ditemukan. Silakan daftar dulu." };
  if (user.emailTerverifikasi) redirect("/login?terverifikasi=1");

  const cek = await cekKode(user.id, data.kode);
  if (cek.pesan) return cek;

  await transaksi(async (t) => {
    await t.query(`update users set email_terverifikasi = true, updated_at = now() where id_user = $1`, [user.id]);
    await t.query(`delete from kode_otp where id_user = $1`, [user.id]);
  });
  redirect("/login?terverifikasi=1");
}

export async function kirimUlangKode(email) {
  const user = await satu(`${SQL_USER} where email = $1`, [String(email ?? "").trim().toLowerCase()]);
  // jawaban sama untuk email yang tidak ada, supaya tidak bisa dipakai menebak email terdaftar
  if (!user || user.emailTerverifikasi) return { ok: true };
  const hasil = await kirimKode(user);
  return hasil ?? { ok: true };
}