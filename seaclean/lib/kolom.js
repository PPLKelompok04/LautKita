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

// l = lokasi_budidaya, z = zona
export const KOLOM_LOKASI = `l.id_lokasi as id, l.nama_lokasi as nama, l.jenis_budidaya as ekosistem, l.id_wilayah as "wilayahId",
  l.deskripsi, l.latitude, l.longitude, l.foto_url as "fotoUrl", l.created_at as "createdAt", l.updated_at as "updatedAt"`;

export const KOLOM_ZONA = `z.id_zona as id, z.id_lokasi as "lokasiId", z.nama_zona as nama, z.luas_m2 as "luasM2", z.keterangan`;

// semua zona milik lokasi l sebagai array JSON (urut id)
export const ZONA_JSON = `coalesce((select json_agg(json_build_object('id', z.id_zona, 'lokasiId', z.id_lokasi, 'nama', z.nama_zona,
  'luasM2', z.luas_m2, 'keterangan', z.keterangan) order by z.id_zona) from zona z where z.id_lokasi = l.id_lokasi), '[]') as zona`;
