"use server";

import { refresh } from "next/cache";
import { query, satu } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { kirimNotifikasi } from "@/lib/notifikasi";
import { validasi } from "@/lib/validasi/umum";
import { komentarSchema } from "@/lib/validasi/komentar";

async function postinganTampil(id) {
  const p = await satu(`select id_postingan as id, id_penulis as "penulisId", status_publikasi as status from postingan where id_postingan = $1`, [id]);
  return p?.status === "TAMPIL" ? p : null;
}

// tidak kirim notifikasi ke diri sendiri
function kabari(penerimaId, pelaku, judul, isi, postinganId) {
  if (penerimaId === pelaku.id) return;
  return kirimNotifikasi({ userId: penerimaId, judul, isi, tautan: `/postingan/${postinganId}` });
}

// untuk suka & bagikan: kalau notifikasi yang sama sudah pernah dikirim, jangan kirim lagi
// (supaya like-unlike-like berulang tidak membanjiri notifikasi penulis)
async function kabariSekali(penerimaId, pelaku, judul, isi, postinganId) {
  if (penerimaId === pelaku.id) return;
  const sudah = await satu(
    `select 1 from notifikasi where id_user = $1 and judul = $2 and isi = $3 and tautan = $4 limit 1`,
    [penerimaId, judul, isi, `/postingan/${postinganId}`]
  );
  if (!sudah) await kabari(penerimaId, pelaku, judul, isi, postinganId);
}

export async function toggleSuka(postinganId) {
  const user = await requireRole();
  const batal = await query(`delete from suka where id_postingan = $1 and id_user = $2 returning id_user`, [postinganId, user.id]);
  if (!batal.length) {
    const p = await postinganTampil(postinganId);
    if (!p) return { pesan: "Postingan tidak ditemukan" };
    // on conflict: klik dobel
    await query(`insert into suka (id_postingan, id_user) values ($1, $2) on conflict do nothing`, [postinganId, user.id]);
    await kabariSekali(p.penulisId, user, "Postinganmu disukai", `${user.nama} menyukai postinganmu`, p.id);
  }
  refresh();
}

// toggle: kalau sudah dibagikan, panggilan ini membatalkan repost
export async function bagikanPostingan(postinganId, keterangan) {
  const user = await requireRole();
  const batal = await query(`delete from bagikan where id_postingan = $1 and id_user = $2 returning id_bagikan`, [postinganId, user.id]);
  if (batal.length) {
    refresh();
    return { ok: true };
  }

  const p = await postinganTampil(postinganId);
  if (!p) return { pesan: "Postingan tidak ditemukan" };
  await query(
    `insert into bagikan (id_postingan, id_user, keterangan) values ($1, $2, $3) on conflict do nothing`,
    [postinganId, user.id, String(keterangan ?? "").trim().slice(0, 280) || null]
  );
  await kabariSekali(p.penulisId, user, "Postinganmu dibagikan", `${user.nama} membagikan postinganmu`, p.id);
  refresh();
  return { ok: true };
}

// parentId diisi kalau membalas komentar
export async function tambahKomentar(postinganId, parentId, _state, formData) {
  const user = await requireRole();
  const { data, pesan } = validasi(komentarSchema, formData);
  if (pesan) return { pesan };

  const p = await postinganTampil(postinganId);
  if (!p) return { pesan: "Postingan tidak ditemukan" };

  let induk = null;
  if (parentId) {
    induk = await satu(
      `select id_komentar as id, id_parent as "parentId", id_user as "userId" from komentar where id_komentar = $1 and id_postingan = $2`,
      [parentId, postinganId]
    );
    if (!induk) return { pesan: "Komentar yang dibalas sudah dihapus" };
  }

  // balasan cuma satu tingkat
  await query(
    `insert into komentar (id_postingan, id_user, isi, id_parent, updated_at) values ($1, $2, $3, $4, now())`,
    [postinganId, user.id, data.isi, induk ? (induk.parentId ?? induk.id) : null]
  );
  await kabari(p.penulisId, user, "Komentar baru", `${user.nama}: ${data.isi.slice(0, 80)}`, p.id);
  if (induk && induk.userId !== p.penulisId) {
    await kabari(induk.userId, user, "Komentarmu dibalas", `${user.nama}: ${data.isi.slice(0, 80)}`, p.id);
  }
  refresh();
  return { ok: true };
}

// pemilik komentar, penulis postingan, atau admin
export async function hapusKomentar(id) {
  const user = await requireRole();
  const k = await satu(
    `select k.id_user as "userId", p.id_penulis as "penulisId"
     from komentar k join postingan p on p.id_postingan = k.id_postingan where k.id_komentar = $1`,
    [id]
  );
  if (!k) return { pesan: "Komentar tidak ditemukan" };
  if (![k.userId, k.penulisId].includes(user.id) && user.role.kode !== "ADMIN") {
    return { pesan: "Kamu tidak bisa menghapus komentar ini" };
  }
  // balasannya ikut terhapus (on delete cascade)
  await query(`delete from komentar where id_komentar = $1`, [id]);
  refresh();
}
