"use server";

import { refresh } from "next/cache";
import { query, satu, transaksi } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { bolehAkses } from "@/lib/akses";
import { gagal, validasi } from "@/lib/validasi/umum";
import { ambilTag, postinganSchema } from "@/lib/validasi/postingan";

// simpan #tag dari isi postingan; tag yang belum ada dibuat dulu
function simpanTag(t, postinganId, isi) {
  const tag = ambilTag(isi);
  if (!tag.length) return;
  return t.query(
    `with t as (
       insert into tag (nama_tag) select unnest($2::text[])
       on conflict (nama_tag) do update set nama_tag = excluded.nama_tag returning id_tag
     )
     insert into postingan_tag (id_postingan, id_tag) select $1, id_tag from t`,
    [postinganId, tag]
  );
}

export async function buatPostingan(_state, formData) {
  const user = await requireRole();
  const { data, pesan, nilai } = validasi(postinganSchema, formData);
  if (pesan) return { pesan, nilai };

  await transaksi(async (t) => {
    const p = await t.satu(
      `insert into postingan (id_penulis, isi, gambar_url, kategori, id_wilayah, updated_at)
       values ($1, $2, $3, $4, $5, now()) returning id_postingan`,
      [user.id, data.isi, data.gambarUrl, data.kategori, data.wilayahId]
    );
    await simpanTag(t, p.id_postingan, data.isi);
  });
  refresh();
  return { ok: true };
}

// cuma penulis yang bisa edit
export async function ubahPostingan(id, _state, formData) {
  const user = await requireRole();
  const { data, pesan, nilai } = validasi(postinganSchema, formData);
  if (pesan) return { pesan, nilai };

  const ada = await transaksi(async (t) => {
    const p = await t.satu(
      `update postingan set isi = $3, gambar_url = $4, kategori = $5, id_wilayah = $6, updated_at = now()
       where id_postingan = $1 and id_penulis = $2 returning id_postingan`,
      [id, user.id, data.isi, data.gambarUrl, data.kategori, data.wilayahId]
    );
    if (!p) return false;
    await t.query(`delete from postingan_tag where id_postingan = $1`, [id]);
    await simpanTag(t, id, data.isi);
    return true;
  });
  if (!ada) return gagal("Data tidak ditemukan", formData);
  refresh();
  return { ok: true };
}

// penulis, atau yang punya akses moderasi postingan, bisa hapus
export async function hapusPostingan(id) {
  const user = await requireRole();
  const moderator = bolehAkses(user.role.kode, user.role.akses, "/admin/postingan");
  const hapus = await satu(
    `delete from postingan where id_postingan = $1 and ($2 or id_penulis = $3) returning id_postingan`,
    [id, moderator, user.id]
  );
  if (!hapus) return { pesan: "Data tidak ditemukan" };
  refresh();
}
