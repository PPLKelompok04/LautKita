"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { query, satu } from "@/lib/db";
import { requireRole } from "@/lib/auth";
import { DUPLIKAT, MASIH_DIPAKAI, gagal, pesanErrorDb, validasi } from "@/lib/validasi/umum";
import { ROLE_SISTEM, roleSchema } from "@/lib/validasi/user";
import { HALAMAN_AKSES } from "../menu";

export async function simpanRole(id, _state, formData) {
  await requireRole("ADMIN");
  // checkbox hak akses bisa lebih dari satu, jadi dibaca dengan getAll (validasi() hanya mengambil satu nilai)
  const akses = formData.getAll("akses").filter((h) => HALAMAN_AKSES.some((x) => x.href === h));
  const { data: isi, pesan, nilai } = validasi(roleSchema, formData);
  if (pesan) return { pesan, nilai: { ...nilai, akses } };
  const data = { ...isi, akses: isi.kode === "ADMIN" ? [] : akses };
  // kembalikan isian form termasuk semua centang hak akses
  const gagalRole = (pesan) => {
    const hasil = gagal(pesan, formData);
    return { ...hasil, nilai: { ...hasil.nilai, akses } };
  };

  if (id) {
    const lama = await satu(`select kode_role as kode from roles where id_role = $1`, [id]);
    if (lama && ROLE_SISTEM.includes(lama.kode) && lama.kode !== data.kode) {
      return gagalRole("Kode role bawaan sistem tidak boleh diganti");
    }
  }

  try {
    const nilai = [data.kode, data.nama, data.deskripsi, data.akses];
    if (id) {
      await query(
        `update roles set kode_role = $2, nama_role = $3, deskripsi = $4, hak_akses = $5 where id_role = $1`,
        [id, ...nilai]
      );
    } else {
      await query(`insert into roles (kode_role, nama_role, deskripsi, hak_akses) values ($1, $2, $3, $4)`, nilai);
    }
  } catch (e) {
    // kode dan nama role sama-sama unik
    if (e?.code === DUPLIKAT) return gagalRole("Kode atau nama role sudah dipakai");
    return gagalRole(pesanErrorDb(e));
  }
  redirect("/admin/role");
}

export async function hapusRole(id) {
  await requireRole("ADMIN");
  const role = await satu(`select kode_role as kode from roles where id_role = $1`, [id]);
  if (role && ROLE_SISTEM.includes(role.kode)) return { pesan: "Role bawaan sistem tidak boleh dihapus" };
  try {
    await query(`delete from roles where id_role = $1`, [id]);
  } catch (e) {
    if (e?.code === MASIH_DIPAKAI || e?.code === "23001") return { pesan: "Role masih dipakai user, pindahkan dulu user-nya" };
    return { pesan: pesanErrorDb(e) };
  }
  refresh();
}
