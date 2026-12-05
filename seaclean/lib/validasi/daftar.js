import { z } from "zod";
import { idOpsional, teksWajib } from "./umum";

// Form daftar akun relawan (halaman /daftar)
export const daftarSchema = z
  .object({
    nama: teksWajib("Nama", 3).pipe(z.string().max(100, "Nama maksimal 100 karakter")),
    email: z.email("Format email tidak valid").transform((v) => v.trim().toLowerCase()),
    wilayahId: idOpsional("Wilayah"),
    password: z.string({ message: "Password wajib diisi" }).min(8, "Password minimal 8 karakter").max(72, "Password maksimal 72 karakter"),
    // nama field mengandung "password" supaya tidak ikut dikembalikan ke form oleh gagal()
    konfirmasiPassword: z.string({ message: "Ulangi password" }),
  })
  .refine((d) => d.password === d.konfirmasiPassword, { message: "Ulangi password tidak sama dengan password" });

// Form daftar akun admin (halaman /daftar-admin). Wajib kode undangan yang dicocokkan dengan ADMIN_INVITE_CODE di server.
export const daftarAdminSchema = z
  .object({
    nama: teksWajib("Nama", 3).pipe(z.string().max(100, "Nama maksimal 100 karakter")),
    email: z.email("Format email tidak valid").transform((v) => v.trim().toLowerCase()),
    kodeUndangan: z.string({ message: "Kode undangan wajib diisi" }).trim().min(1, "Kode undangan wajib diisi"),
    password: z.string({ message: "Password wajib diisi" }).min(8, "Password minimal 8 karakter").max(72, "Password maksimal 72 karakter"),
    konfirmasiPassword: z.string({ message: "Ulangi password" }),
  })
  .refine((d) => d.password === d.konfirmasiPassword, { message: "Ulangi password tidak sama dengan password" });


// Kode OTP 6 angka dari email
export const otpSchema = z.object({
  email: z.email("Email tidak valid").transform((v) => v.trim().toLowerCase()),
  kode: z
    .string({ message: "Kode wajib diisi" })
    .trim()
    .regex(/^\d{6}$/, "Kode terdiri dari 6 angka"),
});

export const OTP_BERLAKU_MENIT = 10;
export const OTP_JEDA_KIRIM_DETIK = 60;
export const OTP_MAKS_PERCOBAAN = 5;
