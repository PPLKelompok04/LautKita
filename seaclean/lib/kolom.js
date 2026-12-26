// Daftar kolom SELECT yang sering dipakai, nama kolom database diubah ke nama yang dipakai di kode.
// Alias tabel: u = users, r = roles, w = wilayah.

export const KOLOM_USER = `u.id_user as id, u.nama_lengkap as nama, u.email, u.no_telepon as "noTelepon",
  u.foto_url as "fotoUrl", u.is_active as aktif, u.email_terverifikasi as "emailTerverifikasi",
  u.id_role as "roleId", u.id_wilayah as "wilayahId", u.created_at as "createdAt", u.updated_at as "updatedAt"`;

export const KOLOM_ROLE = `r.id_role as id, r.kode_role as kode, r.nama_role as nama, r.deskripsi,
  coalesce(r.hak_akses, '{}') as akses`;

export const KOLOM_WILAYAH = `w.id_wilayah as id, w.nama_wilayah as nama, w.kabupaten_kota as "kabupatenKota",
  w.provinsi, w.latitude, w.longitude`;

// role user sebagai satu objek { id, kode, nama, akses }
export const ROLE_JSON = `json_build_object('id', r.id_role, 'kode', r.kode_role, 'nama', r.nama_role,
  'akses', coalesce(r.hak_akses, '{}')) as role`;
