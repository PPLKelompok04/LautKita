-- PBI-05: kolom tanggal_selesai sempat ditambahkan lalu dibatalkan (jam selesai cukup ditulis "selesai").
-- IF EXISTS supaya aman di database yang belum pernah punya kolom ini.
ALTER TABLE "kegiatan" DROP COLUMN IF EXISTS "tanggal_selesai";
