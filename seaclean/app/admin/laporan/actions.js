"use server";

import { redirect } from "next/navigation";
import { satu } from "@/lib/db";
import { requireAkses } from "@/lib/auth";

// untuk laporan spam / dobel
export async function hapusLaporanAdmin(id) {
  await requireAkses("/admin/laporan");
  // verifikasi & tindak lanjutnya ikut terhapus (on delete cascade)
  const hapus = await satu(`delete from laporan_pencemaran where id_laporan = $1 returning id_laporan`, [id]);
  if (!hapus) return { pesan: "Data tidak ditemukan" };
  redirect("/admin/laporan");
}
