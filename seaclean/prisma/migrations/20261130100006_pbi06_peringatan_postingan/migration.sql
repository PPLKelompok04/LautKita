-- PBI-06: tabel pesan peringatan moderasi postingan.
-- Model PeringatanPostingan sudah ada di skema sejak PBI-06, tetapi tabelnya tidak pernah dibuat lewat migrasi
-- (di database lama tabel ini dibuat langsung). Ditulis IF NOT EXISTS supaya aman dijalankan di database lama
-- yang sudah punya tabelnya, maupun di database baru yang dibuat dari nol.

-- CreateTable
CREATE TABLE IF NOT EXISTS "peringatan_postingan" (
    "id_peringatan" SERIAL NOT NULL,
    "id_postingan" INTEGER NOT NULL,
    "id_admin" INTEGER NOT NULL,
    "pesan" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "peringatan_postingan_pkey" PRIMARY KEY ("id_peringatan")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "peringatan_postingan_id_postingan_idx" ON "peringatan_postingan"("id_postingan");

-- AddForeignKey (hapus postingan -> peringatannya ikut terhapus)
ALTER TABLE "peringatan_postingan" DROP CONSTRAINT IF EXISTS "peringatan_postingan_id_postingan_fkey";
ALTER TABLE "peringatan_postingan" ADD CONSTRAINT "peringatan_postingan_id_postingan_fkey" FOREIGN KEY ("id_postingan") REFERENCES "postingan"("id_postingan") ON DELETE CASCADE ON UPDATE CASCADE;
