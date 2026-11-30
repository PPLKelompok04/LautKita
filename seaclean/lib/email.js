import nodemailer from "nodemailer";

// Hanya untuk kode server (Server Action). Jangan di-import dari komponen "use client".

// Pengiriman email lewat SMTP Gmail.
// Isi GMAIL_USER (alamat Gmail pengirim) dan GMAIL_APP_PASSWORD (App Password 16 huruf dari
// Akun Google > Keamanan > Verifikasi 2 Langkah > Sandi aplikasi). Password Gmail biasa tidak bisa dipakai.
//
// Kalau keduanya belum diisi dan aplikasi jalan di mode dev, email tidak dikirim tetapi isinya
// ditulis ke terminal server, supaya fitur daftar akun tetap bisa dicoba tanpa Gmail.

let transport;

function siapkanTransport() {
  transport ??= nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
  });
  return transport;
}

export function emailSiap() {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

// return true kalau terkirim (atau dicetak ke terminal di mode dev), false kalau gagal
export async function kirimEmail({ ke, judul, teks, html }) {
  if (!emailSiap()) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[email dev] GMAIL_USER/GMAIL_APP_PASSWORD belum diisi, email tidak dikirim.\nKe: ${ke}\nJudul: ${judul}\n${teks}\n`);
      return true;
    }
    console.error("GMAIL_USER / GMAIL_APP_PASSWORD belum diisi");
    return false;
  }
  try {
    await siapkanTransport().sendMail({ from: `"LautKita" <${process.env.GMAIL_USER}>`, to: ke, subject: judul, text: teks, html });
    return true;
  } catch (e) {
    console.error("Gagal mengirim email:", e?.message);
    return false;
  }
}
