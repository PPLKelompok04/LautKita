"use server";

import { refresh } from "next/cache";
import { query, satu, transaksi } from "@/lib/db";
import { requireAkses } from "@/lib/auth";
import { pesanErrorDb } from "@/lib/validasi/umum";
import { kirimNotifikasi } from "@/lib/notifikasi";
import { LABEL_STATUS_POSTINGAN } from "@/lib/validasi/postingan";

// sembunyikan / tampilkan postingan
export async function ubahStatusPostingan(id, status) {
  await requireAkses("/admin/postingan");
  if (!LABEL_STATUS_POSTINGAN[status]) return { pesan: "Status tidak valid" };
  try {
    await query(`update postingan set status_publikasi = $2, updated_at = now() where id_postingan = $1`, [id, status]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}

// kirim pesan peringatan ke penulis (opsional sekalian menyembunyikan postingan)
export async function kirimPeringatan(postinganId, pesan, sembunyikan = false) {
  const sesi = await requireAkses("/admin/postingan");

  const teks = String(pesan || "").trim();
  if (teks.length < 5) return { pesan: "Pesan peringatan minimal 5 karakter" };
  if (teks.length > 500) return { pesan: "Pesan peringatan maksimal 500 karakter" };

  try {
    // ambil id admin dari sesi; kalau bentuk sesinya beda, pakai admin pertama
    let adminId = Number(sesi?.id ?? sesi?.user?.id);
    if (!Number.isInteger(adminId)) {
      const admin = await satu(
        `select u.id_user as id from users u join roles r on r.id_role = u.id_role where r.kode_role = 'ADMIN' order by u.id_user limit 1`
      );
      adminId = admin?.id;
    }
    if (!adminId) return { pesan: "Admin tidak ditemukan" };

    const postingan = await satu(`select id_penulis as "penulisId" from postingan where id_postingan = $1`, [postinganId]);
    if (!postingan) return { pesan: "Postingan tidak ditemukan" };

    await transaksi(async (t) => {
      await t.query(`insert into peringatan_postingan (id_postingan, id_admin, pesan) values ($1, $2, $3)`, [postinganId, adminId, teks]);
      // peringatan dikirim ke penulis lewat notifikasi
      await kirimNotifikasi(
        {
          userId: postingan.penulisId,
          judul: sembunyikan ? "Postinganmu disembunyikan admin" : "Peringatan untuk postinganmu",
          isi: teks,
          tautan: `/postingan/${postinganId}`,
        },
        t
      );
      if (sembunyikan) {
        await t.query(`update postingan set status_publikasi = 'DISEMBUNYIKAN', updated_at = now() where id_postingan = $1`, [postinganId]);
      }
    });
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}

// edit pesan peringatan
export async function ubahPeringatan(idPeringatan, pesan) {
  await requireAkses("/admin/postingan");

  const teks = String(pesan || "").trim();
  if (teks.length < 5) return { pesan: "Pesan peringatan minimal 5 karakter" };
  if (teks.length > 500) return { pesan: "Pesan peringatan maksimal 500 karakter" };

  try {
    await query(`update peringatan_postingan set pesan = $2 where id_peringatan = $1`, [idPeringatan, teks]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}

// hapus pesan peringatan
export async function hapusPeringatan(idPeringatan) {
  await requireAkses("/admin/postingan");
  try {
    await query(`delete from peringatan_postingan where id_peringatan = $1`, [idPeringatan]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}
