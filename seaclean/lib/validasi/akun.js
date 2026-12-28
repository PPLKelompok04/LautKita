import { z } from "zod";
import { idOpsional, teksOpsional, teksWajib, urlFile } from "./umum";

// Halaman profil (/profil) dan lupa password (/lupa-password)

const email = z.email("Format email tidak valid").transform((v) => v.trim().toLowerCase());
const kode = z
  .string({ message: "Kode wajib diisi" })
  .trim()
  .regex(/^\d{6}$/, "Kode terdiri dari 6 angka");
const passwordBaru = z
  .string({ message: "Password baru wajib diisi" })
  .min(8, "Password baru minimal 8 karakter")
  .max(72, "Password baru maksimal 72 karakter");
const samaDenganUlang = [(d) => d.passwordBaru === d.konfirmasiPassword, { message: "Ulangi password tidak sama dengan password baru" }];

export const profilSchema = z.object({
  nama: teksWajib("Nama", 3).pipe(z.string().max(100, "Nama maksimal 100 karakter")),
  noTelepon: teksOpsional().pipe(z.string().regex(/^[0-9+\-\s]{8,20}$/, "Nomor telepon tidak valid").nullable()),
  wilayahId: idOpsional("Wilayah"),
  fotoUrl: urlFile(),
});

export const gantiPasswordSchema = z
  .object({
    passwordLama: z.string({ message: "Password lama wajib diisi" }).min(1, "Password lama wajib diisi"),
    passwordBaru,
    konfirmasiPassword: z.string({ message: "Ulangi password baru" }),
  })
  .refine(...samaDenganUlang)
  .refine((d) => d.passwordBaru !== d.passwordLama, { message: "Password baru harus berbeda dari password lama" });

export const emailSchema = z.object({ email });
export const kodeSchema = z.object({ kode });

export const resetPasswordSchema = z
  .object({ email, kode, passwordBaru, konfirmasiPassword: z.string({ message: "Ulangi password baru" }) })
  .refine(...samaDenganUlang);
