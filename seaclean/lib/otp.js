import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { satu, transaksi } from "@/lib/db";
import { kirimEmail } from "@/lib/email";
import { OTP_BERLAKU_MENIT, OTP_JEDA_KIRIM_DETIK, OTP_MAKS_PERCOBAAN } from "@/lib/validasi/daftar";

// Kode OTP lewat email untuk daftar akun, lupa password, dan ganti email.
// Hanya untuk kode server. Satu user cuma punya satu kode aktif.

const SQL_OTP_TERAKHIR = `select id_otp as id, kode_hash as "kodeHash", kedaluwarsa_at as kedaluwarsa, percobaan, tujuan,
  created_at as "createdAt" from kode_otp where id_user = $1 order by created_at desc limit 1`;

const ISI_EMAIL = {
  DAFTAR: {
    kalimat: "Kode verifikasi akun LautKita kamu:",
    abaikan: "Kalau kamu tidak merasa mendaftar di LautKita, abaikan email ini.",
  },
  RESET: {
    kalimat: "Kode untuk membuat password baru akun LautKita kamu:",
    abaikan: "Kalau kamu tidak meminta reset password, abaikan email ini. Password kamu tidak berubah.",
  },
  EMAIL: {
    kalimat: "Kode untuk memakai alamat ini sebagai email akun LautKita kamu:",
    abaikan: "Kalau kamu tidak meminta perubahan email, abaikan email ini.",
  },
};

// Kode disimpan sebagai HMAC, bukan teks asli
function hashKode(kode) {
  return createHmac("sha256", process.env.NEXTAUTH_SECRET ?? "lautkita").update(kode).digest("hex");
}

function kodeCocok(kode, hash) {
  const a = Buffer.from(hashKode(kode));
  const b = Buffer.from(hash);
  return a.length === b.length && timingSafeEqual(a, b);
}

// Buat kode baru lalu kirim ke `ke` (default email user). return { pesan } kalau gagal.
export async function kirimKode(user, tujuan = "DAFTAR", ke = user.email) {
  const terakhir = await satu(SQL_OTP_TERAKHIR, [user.id]);
  if (terakhir) {
    const sisa = Math.ceil(OTP_JEDA_KIRIM_DETIK - (Date.now() - terakhir.createdAt.getTime()) / 1000);
    if (sisa > 0) return { pesan: `Tunggu ${sisa} detik sebelum meminta kode baru` };
  }

  const kode = String(randomInt(0, 1000000)).padStart(6, "0");
  const otp = await transaksi(async (t) => {
    await t.query(`delete from kode_otp where id_user = $1`, [user.id]);
    return t.satu(
      `insert into kode_otp (id_user, kode_hash, kedaluwarsa_at, tujuan) values ($1, $2, $3, $4) returning id_otp as id`,
      [user.id, hashKode(kode), new Date(Date.now() + OTP_BERLAKU_MENIT * 60000), tujuan]
    );
  });

  const { kalimat, abaikan } = ISI_EMAIL[tujuan];
  const terkirim = await kirimEmail({
    ke,
    judul: `Kode verifikasi LautKita: ${kode}`,
    teks: `Halo ${user.nama},\n\n${kalimat} ${kode}\nKode berlaku ${OTP_BERLAKU_MENIT} menit. Jangan bagikan kode ini ke siapa pun.\n\n${abaikan}`,
    html: `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;color:#1b2430">
      <h2 style="color:#13678a;margin-bottom:4px">LautKita</h2>
      <p>Halo ${user.nama.replace(/[<>&]/g, "")},</p>
      <p>${kalimat}</p>
      <p style="font-size:32px;font-weight:bold;letter-spacing:8px;background:#e9f5ff;padding:12px 16px;border-radius:12px;text-align:center">${kode}</p>
      <p>Kode berlaku <b>${OTP_BERLAKU_MENIT} menit</b>. Jangan bagikan kode ini ke siapa pun.</p>
      <p style="color:#6b7280;font-size:12px">${abaikan}</p>
    </div>`,
  });
  if (!terkirim) {
    await satu(`delete from kode_otp where id_otp = $1`, [otp.id]);
    return { pesan: "Email verifikasi gagal dikirim. Coba lagi beberapa saat lagi." };
  }
  return null;
}

// Cocokkan kode dari user. return { pesan } kalau salah/kedaluwarsa, { ok: true } kalau benar.
// Kode untuk tujuan lain (mis. kode daftar dipakai untuk ganti email) dianggap tidak berlaku.
export async function cekKode(userId, kode, tujuan = "DAFTAR") {
  const otp = await satu(SQL_OTP_TERAKHIR, [userId]);
  if (!otp || otp.tujuan !== tujuan || otp.kedaluwarsa < new Date()) {
    return { pesan: "Kode sudah kedaluwarsa. Tekan \"Kirim ulang kode\"." };
  }
  if (otp.percobaan >= OTP_MAKS_PERCOBAAN) return { pesan: "Terlalu banyak percobaan salah. Tekan \"Kirim ulang kode\"." };

  if (!kodeCocok(kode, otp.kodeHash)) {
    const naik = await satu(`update kode_otp set percobaan = percobaan + 1 where id_otp = $1 returning percobaan`, [otp.id]);
    const sisa = OTP_MAKS_PERCOBAAN - naik.percobaan;
    return { pesan: sisa > 0 ? `Kode salah. Sisa ${sisa} percobaan.` : "Kode salah. Tekan \"Kirim ulang kode\" untuk kode baru." };
  }
  return { ok: true };
}
