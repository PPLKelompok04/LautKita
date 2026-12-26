-- Daftar akun relawan + verifikasi email dengan kode OTP
-- AlterTable: akun yang sudah ada dan akun buatan admin dianggap sudah terverifikasi
ALTER TABLE "users" ADD COLUMN "email_terverifikasi" BOOLEAN NOT NULL DEFAULT true;

-- CreateTable
CREATE TABLE "kode_otp" (
    "id_otp" SERIAL NOT NULL,
    "id_user" INTEGER NOT NULL,
    "kode_hash" TEXT NOT NULL,
    "kedaluwarsa_at" TIMESTAMP(3) NOT NULL,
    "percobaan" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kode_otp_pkey" PRIMARY KEY ("id_otp")
);

-- CreateIndex
CREATE INDEX "kode_otp_id_user_idx" ON "kode_otp"("id_user");

-- AddForeignKey
ALTER TABLE "kode_otp" ADD CONSTRAINT "kode_otp_id_user_fkey" FOREIGN KEY ("id_user") REFERENCES "users"("id_user") ON DELETE CASCADE ON UPDATE CASCADE;
