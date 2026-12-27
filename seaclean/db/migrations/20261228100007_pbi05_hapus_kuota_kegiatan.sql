-- PBI-05: kegiatan tidak lagi dibatasi kuota, relawan cukup melihat jumlah peserta yang ikut.
-- Kegiatan yang sempat berstatus "Kuota Penuh" dibuka lagi.
UPDATE "kegiatan" SET "status" = 'DIBUKA' WHERE "status" = 'PENUH';
ALTER TABLE "kegiatan" DROP COLUMN IF EXISTS "kuota";
