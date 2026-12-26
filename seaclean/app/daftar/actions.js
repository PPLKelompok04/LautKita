"use server";

import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { satu, transaksi } from "@/lib/db";
import { kirimEmail } from "@/lib/email";
import { gagal, validasi } from "@/lib/validasi/umum";
import { OTP_BERLAKU_MENIT, OTP_JEDA_KIRIM_DETIK, OTP_MAKS_PERCOBAAN, daftarSchema, otpSchema } from "@/lib/validasi/daftar";

const SQL_USER = `select id_user as id, nama_lengkap as nama, email, email_terverifikasi as "emailTerverifikasi" from users`;
const SQL_OTP_TERAKHIR = `select id_otp as id, kode_hash as "kodeHash", kedaluwarsa_at as kedaluwarsa, percobaan, created_at as "createdAt"
  from kode_otp where id_user = $1 order by created_at desc limit 1`;

// Kode OTP disimpan sebagai HMAC, bukan teks asli
function hashKode(kode) {
  return createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "lautkita").update(kode).digest("hex");
}

function kodeCocok(kode, hash) {
  const a = Buffer.from(hashKode(kode));
  const b = Buffer.from(hash);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Buat kode baru, simpan, lalu kirim ke email user. return { pesan } kalau gagal.
async function kirimKode(user) {
  const terakhir = await satu(SQL_OTP_TERAKHIR, [user.id]);
  if (terakhir) {
    const sisa = Math.ceil(OTP_JEDA_KIRIM_DETIK - (Date.now() - terakhir.createdAt.getTime()) / 1000);
    if (sisa > 0) return { pesan: `Tunggu ${sisa} detik sebelum meminta kode baru` };
  }

  const kode = String(randomInt(0, 1000000)).padStart(6, "0");
  const otp = await transaksi(async (t) => {
    // satu kode aktif per user
    await t.query(`delete from kode_otp where id_user = $1`, [user.id]);
    return t.satu(
      `insert into kode_otp (id_user, kode_hash, kedaluwarsa_at) values ($1, $2, $3) returning id_otp as id`,
      [user.id, hashKode(kode), new Date(Date.now() + OTP_BERLAKU_MENIT * 60000)]
    );
  });

  const terkirim = await kirimEmail({
    ke: user.email,
    judul: `Kode verifikasi LautKita: ${kode}`,
    teks: `Halo ${user.nama},\n\nKode verifikasi akun LautKita kamu: ${kode}\nKode berlaku ${OTP_BERLAKU_MENIT} menit. Jangan bagikan kode ini ke siapa pun.\n\nKalau kamu tidak merasa mendaftar di LautKita, abaikan email ini.`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#1b2430">
      <h2 style="color:#13678a;margin-bottom:4px">LautKita</h2>
      <p>Halo ${user.nama.replace(/[<>&]/g, "")},</p>
      <p>Kode verifikasi akun LautKita kamu:</p>
      <p style="font-size:32px;font-weight:bold;letter-spacing:8px;background:#e9f5ff;padding:12px 16px;border-radius:12px;text-align:center">${kode}</p>
      <p>Kode berlaku <b>${OTP_BERLAKU_MENIT} menit</b>. Jangan bagikan kode ini ke siapa pun.</p>
      <p style="color:#6b7280;font-size:12px">Kalau kamu tidak merasa mendaftar di LautKita, abaikan email ini.</p>
    </div>`,
  });
  if (!terkirim) {
    await satu(`delete from kode_otp where id_otp = $1`, [otp.id]);
    return { pesan: "Email verifikasi gagal dikirim. Coba lagi beberapa saat lagi." };
  }
  return null;
}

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

// Bandingkan dua teks tanpa membocorkan panjang/isi lewat waktu respons
function samaAman(a, b) {
  const ha = createHmac("sha256", "banding").update(a).digest();
  const hb = createHmac("sha256", "banding").update(b).digest();
  return timingSafeEqual(ha, hb);
}

// Daftar akun admin. Hanya bisa kalau kode undangan cocok dengan ADMIN_INVITE_CODE di .env.
export async function daftarAdmin(_state, formData) {
  const tolak = (pesan) => {
    const hasil = gagal(pesan, formData);
    delete hasil.nilai.kodeUndangan; // kode undangan tidak dikembalikan ke form
    return hasil;
  };

  const { data, pesan } = validasi(daftarAdminSchema, formData);
  if (pesan) return tolak(pesan);

  const kodeAsli = process.env.ADMIN_INVITE_CODE;
  if (!kodeAsli) return tolak("Pendaftaran admin belum diaktifkan. Hubungi pengelola sistem.");
  if (!samaAman(data.kodeUndangan, kodeAsli)) return tolak("Kode undangan admin salah");

  const hasil = await buatAkunBaru(data, "ADMIN", formData);
  if (hasil?.nilai) delete hasil.nilai.kodeUndangan;
  return hasil;
}

export async function verifikasiKode(_state, formData) {
  const { data, pesan } = validasi(otpSchema, formData);
  if (pesan) return { pesan };

  const user = await satu(`${SQL_USER} where email = $1`, [data.email]);
  if (!user) return { pesan: "Akun tidak ditemukan. Silakan daftar dulu." };
  if (user.emailTerverifikasi) redirect("/login?terverifikasi=1");

  const otp = await satu(SQL_OTP_TERAKHIR, [user.id]);
  if (!otp || otp.kedaluwarsa < new Date()) return { pesan: "Kode sudah kedaluwarsa. Tekan \"Kirim ulang kode\"." };
  if (otp.percobaan >= OTP_MAKS_PERCOBAAN) return { pesan: "Terlalu banyak percobaan salah. Tekan \"Kirim ulang kode\"." };

  if (!kodeCocok(data.kode, otp.kodeHash)) {
    const naik = await satu(`update kode_otp set percobaan = percobaan + 1 where id_otp = $1 returning percobaan`, [otp.id]);
    const sisa = OTP_MAKS_PERCOBAAN - naik.percobaan;
    return { pesan: sisa > 0 ? `Kode salah. Sisa ${sisa} percobaan.` : "Kode salah. Tekan \"Kirim ulang kode\" untuk kode baru." };
  }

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