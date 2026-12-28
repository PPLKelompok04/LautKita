-- Halaman profil: ganti email lewat kode OTP, dan lupa password.
-- email_baru = email yang menunggu dikonfirmasi lewat kode, tujuan = untuk apa kode OTP dibuat.
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "email_baru" TEXT;
ALTER TABLE "kode_otp" ADD COLUMN IF NOT EXISTS "tujuan" TEXT NOT NULL DEFAULT 'DAFTAR';
