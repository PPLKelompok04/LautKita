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

// s = spesies, b = bibit
export const KOLOM_SPESIES = `s.id_spesies as id, s.nama_lokal as "namaLokal", s.nama_ilmiah as "namaIlmiah", s.golongan as ekosistem,
  s.status_konservasi as "statusKonservasi", s.deskripsi, s.is_active as aktif, s.umur_bibit as "umurBibit", s.substrat,
  s.salinitas, s.kondisi_perairan as "kondisiPerairan", s.cara_menanam as "caraMenanam", s.foto_url as "fotoUrl",
  s.dokumen_url as "dokumenUrl", s.created_at as "createdAt", s.updated_at as "updatedAt"`;

// p = program
export const KOLOM_PROGRAM = `p.id_program as id, p.nama_program as nama, p.penyelenggara, p.jenis_budidaya as ekosistem,
  p.id_lokasi as "lokasiId", p.id_spesies as "spesiesId", p.deskripsi, p.tanggal_mulai as "tanggalMulai",
  p.tanggal_selesai as "tanggalSelesai", p.batas_pendaftaran as "batasPendaftaran", p.waktu_penanaman as "waktuPenanaman",
  p.kuota_peserta as "kuotaPeserta", p.target_bibit as "targetBibit", p.pendamping, p.monitoring, p.persyaratan, p.status,
  p.foto_url as "fotoUrl", p.dokumen_url as "dokumenUrl", p.created_at as "createdAt", p.updated_at as "updatedAt"`;

// jumlah peserta program p yang sudah disetujui
export const JUMLAH_PESERTA_PROGRAM = `(select count(*) from peserta_program pp
  where pp.id_program = p.id_program and pp.status = 'DISETUJUI') as "jumlahPeserta"`;

// k = kegiatan
export const KOLOM_KEGIATAN = `k.id_kegiatan as id, k.judul, k.jenis, k.deskripsi, k.tanggal_mulai as tanggal, k.id_wilayah as "wilayahId",
  k.lokasi_teks as "namaLokasi", k.latitude, k.longitude, k.kuota, k.status, k.foto_url as "fotoUrl",
  k.created_at as "createdAt", k.updated_at as "updatedAt"`;

export const KOLOM_KATEGORI = `kp.id_kategori as id, kp.nama_kategori as nama, kp.jenis, kp.tingkat_keparahan as "tingkatKeparahan",
  kp.warna_marker as "warnaPeta", kp.deskripsi, kp.ikon_url as "ikonUrl", kp.is_active as aktif,
  kp.created_at as "createdAt", kp.updated_at as "updatedAt"`;

// ra = rawan_abrasi
export const KOLOM_RAWAN_ABRASI = `ra.id_abrasi as id, ra.nama_titik as nama, ra.id_wilayah as "wilayahId", ra.latitude, ra.longitude,
  ra.tingkat_kerawanan as "tingkatKerawanan", ra.panjang_garis_pantai_m as "panjangGarisPantaiM",
  ra.laju_abrasi_m_per_tahun as "lajuAbrasiMPerTahun", ra.tanggal_pendataan as "tanggalPendataan", ra.keterangan,
  ra.foto_url as "fotoUrl", ra.dokumen_url as "dokumenUrl", ra.created_at as "createdAt", ra.updated_at as "updatedAt"`;

// lp = laporan_pencemaran, sekalian nama kategori & pelapor (dipakai <RincianLaporan>)
export const KOLOM_LAPORAN = `lp.id_laporan as id, lp.id_pelapor as "pelaporId", lp.is_anonim as anonim, lp.id_kategori as "kategoriId",
  lp.judul, lp.deskripsi, lp.latitude, lp.longitude, lp.lokasi_teks as alamat, lp.foto_url as "fotoUrl", lp.status,
  lp.created_at as "createdAt", lp.updated_at as "updatedAt",
  json_build_object('nama', kp.nama_kategori) as kategori, json_build_object('nama', pu.nama_lengkap) as pelapor`;
export const DARI_LAPORAN = `from laporan_pencemaran lp
  join kategori_pencemaran kp on kp.id_kategori = lp.id_kategori
  join users pu on pu.id_user = lp.id_pelapor`;

// Tanggal di dalam json diberi "at time zone 'utc'" supaya terbaca sebagai UTC, bukan jam lokal.
export const VERIFIKASI_LAPORAN_JSON = `(select json_build_object('keputusan', v.keputusan, 'catatan', v.catatan_verifikator,
    'createdAt', v.created_at at time zone 'utc', 'verifikator', json_build_object('nama', vu.nama_lengkap))
  from verifikasi_laporan v join users vu on vu.id_user = v.id_verifikator where v.id_laporan = lp.id_laporan) as verifikasi`;
export const TINDAK_LANJUT_JSON = `(select json_build_object('petugasId', t.id_petugas, 'status', t.status, 'instruksi', t.instruksi,
    'catatanPenanganan', t.catatan_penanganan, 'buktiUrl', t.bukti_url, 'selesaiAt', t.selesai_at at time zone 'utc',
    'createdAt', t.created_at at time zone 'utc', 'petugas', json_build_object('nama', tu.nama_lengkap))
  from tindak_lanjut t join users tu on tu.id_user = t.id_petugas where t.id_laporan = lp.id_laporan) as "tindakLanjut"`;

// mb = monitoring_budidaya
export const KOLOM_MONITORING = `mb.id_monitoring as id, mb.id_program as "programId", mb.id_pencatat as "pencatatId", mb.jenis,
  mb.tanggal_catat as tanggal, mb.jumlah_ditanam as "jumlahDitanam", mb.jumlah_hidup as "jumlahHidup", mb.catatan,
  mb.foto_url as "fotoUrl", mb.status, mb.created_at as "createdAt", mb.updated_at as "updatedAt"`;
