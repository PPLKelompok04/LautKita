"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { query } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { DUPLIKAT, gagal, pesanErrorDb, validasi } from "@/lib/validasi/umum";
import { userSchema } from "@/lib/validasi/user";

export async function simpanUser(id, _state, formData) {
  const admin = await requireRole("ADMIN");
  const { data, pesan, nilai } = validasi(userSchema, formData);
  if (pesan) return { pesan, nilai };

  const { password, ...isi } = data;
  if (!id && !password) return gagal("Password wajib diisi untuk user baru", formData);

  if (id === admin.id) {
    // biar admin tidak menonaktifkan akunnya sendiri
    if (!isi.aktif) return gagal("Tidak bisa menonaktifkan akun sendiri", formData);
    if (isi.roleId !== admin.roleId) return gagal("Tidak bisa mengganti role akun sendiri", formData);
  }
  if (password) isi.passwordHash = await bcrypt.hash(password, 10);

  try {
    const nilai = [isi.nama, isi.email, isi.noTelepon, isi.roleId, isi.wilayahId, isi.aktif, isi.fotoUrl, isi.passwordHash ?? null];
    if (id) {
      // password_hash hanya diganti kalau password diisi
      await query(
        `update users set nama_lengkap = $2, email = $3, no_telepon = $4, id_role = $5, id_wilayah = $6, is_active = $7,
           foto_url = $8, password_hash = coalesce($9, password_hash), updated_at = now()
         where id_user = $1`,
        [id, ...nilai]
      );
    } else {
      await query(
        `insert into users (nama_lengkap, email, no_telepon, id_role, id_wilayah, is_active, foto_url, password_hash, updated_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, now())`,
        nilai
      );
    }
  } catch (e) {
    if (e?.code === DUPLIKAT) return gagal("Email sudah dipakai user lain", formData);
    return gagal(pesanErrorDb(e), formData);
  }
  redirect("/admin/user");
}

export async function hapusUser(id) {
  const admin = await requireRole("ADMIN");
  if (id === admin.id) return { pesan: "Tidak bisa menghapus akun sendiri" };
  try {
    await query(`delete from users where id_user = $1`, [id]);
  } catch (e) {
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}
