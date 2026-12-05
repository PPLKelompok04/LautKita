"use server";

import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { kirimEmail } from "@/lib/email";
import { gagal, validasi } from "@/lib/validasi/umum";
import { OTP_BERLAKU_MENIT, OTP_JEDA_KIRIM_DETIK, OTP_MAKS_PERCOBAAN, daftarAdminSchema, daftarSchema, otpSchema } from "@/lib/validasi/daftar";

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
  const terakhir = await prisma.kodeOtp.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  if (terakhir) {
    const sisa = Math.ceil(OTP_JEDA_KIRIM_DETIK - (Date.now() - terakhir.createdAt.getTime()) / 1000);
    if (sisa > 0) return { pesan: `Tunggu ${sisa} detik sebelum meminta kode baru` };
  }

  const kode = String(randomInt(0, 1000000)).padStart(6, "0");
  const otp = await prisma.$transaction(async (tx) => {
    // satu kode aktif per user
    await tx.kodeOtp.deleteMany({ where: { userId: user.id } });
    return tx.kodeOtp.create({
      data: { userId: user.id, kodeHash: hashKode(kode), kedaluwarsa: new Date(Date.now() + OTP_BERLAKU_MENIT * 60000) },
    });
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
    await prisma.kodeOtp.delete({ where: { id: otp.id } });
    return { pesan: "Email verifikasi gagal dikirim. Coba lagi beberapa saat lagi." };
  }
  return null;
}

// Buat akun (atau perbarui akun yang belum diverifikasi) dengan role tertentu, lalu kirim kode OTP.
async function buatAkunBaru(data, kodeRole, formData) {
  const role = await prisma.role.findUnique({ where: { kode: kodeRole } });
  if (!role) return gagal(`Pendaftaran belum bisa dipakai: role ${kodeRole} belum ada. Hubungi admin.`, formData);

  const passwordHash = await bcrypt.hash(data.password, 10);
  const lama = await prisma.user.findUnique({ where: { email: data.email } });
  if (lama?.emailTerverifikasi) return gagal("Email ini sudah terdaftar. Silakan masuk.", formData);

  const wilayahId = data.wilayahId ?? null;
  const user = lama
    ? await prisma.user.update({ where: { id: lama.id }, data: { nama: data.nama, passwordHash, wilayahId, roleId: role.id } })
    : await prisma.user.create({
        data: { nama: data.nama, email: data.email, passwordHash, wilayahId, roleId: role.id, emailTerverifikasi: false },
      });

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

  const user = await prisma.user.findUnique({ where: { email: data.email } });
  if (!user) return { pesan: "Akun tidak ditemukan. Silakan daftar dulu." };
  if (user.emailTerverifikasi) redirect("/login?terverifikasi=1");

  const otp = await prisma.kodeOtp.findFirst({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  if (!otp || otp.kedaluwarsa < new Date()) return { pesan: "Kode sudah kedaluwarsa. Tekan \"Kirim ulang kode\"." };
  if (otp.percobaan >= OTP_MAKS_PERCOBAAN) return { pesan: "Terlalu banyak percobaan salah. Tekan \"Kirim ulang kode\"." };

  if (!kodeCocok(data.kode, otp.kodeHash)) {
    const naik = await prisma.kodeOtp.update({ where: { id: otp.id }, data: { percobaan: { increment: 1 } } });
    const sisa = OTP_MAKS_PERCOBAAN - naik.percobaan;
    return { pesan: sisa > 0 ? `Kode salah. Sisa ${sisa} percobaan.` : "Kode salah. Tekan \"Kirim ulang kode\" untuk kode baru." };
  }

  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data: { emailTerverifikasi: true } }),
    prisma.kodeOtp.deleteMany({ where: { userId: user.id } }),
  ]);
  redirect("/login?terverifikasi=1");
}

export async function kirimUlangKode(email) {
  const user = await prisma.user.findUnique({ where: { email: String(email ?? "").trim().toLowerCase() } });
  // jawaban sama untuk email yang tidak ada, supaya tidak bisa dipakai menebak email terdaftar
  if (!user || user.emailTerverifikasi) return { ok: true };
  const hasil = await kirimKode(user);
  return hasil ?? { ok: true };
}