import { query } from "@/lib/db";
import { daftarWilayah, opsiWilayah } from "@/lib/wilayah";

const lokasiJson = (w) => `json_build_object('nama', ${w}.nama_wilayah, 'provinsi', ${w}.provinsi)`;

// Ambil postingan dalam bentuk data untuk <KartuPostingan>.
// $1 selalu id user yang melihat; `kondisi` boleh memakai $2 dst.
export function ambilKartu(userId, kondisi, params = [], batas = 50) {
  return query(
    `select p.id_postingan as id, p.id_penulis as "penulisId", p.isi, p.gambar_url as "gambarUrl", p.status_publikasi as status,
       p.kategori, p.id_wilayah as "wilayahId", p.created_at as "createdAt", p.updated_at as "updatedAt",
       json_build_object('nama', u.nama_lengkap, 'fotoUrl', u.foto_url, 'role', json_build_object('nama', r.nama_role)) as penulis,
       -- lokasi postingan (PBI-06); postingan lama tanpa tag lokasi memakai wilayah profil penulis
       case when wp.id_wilayah is not null then ${lokasiJson("wp")} when wu.id_wilayah is not null then ${lokasiJson("wu")} end as lokasi,
       array(select t.nama_tag from postingan_tag pt join tag t on t.id_tag = pt.id_tag
             where pt.id_postingan = p.id_postingan order by t.id_tag) as tag,
       -- pesan peringatan admin hanya ikut kalau yang melihat adalah penulisnya
       (select pp.pesan from peringatan_postingan pp where pp.id_postingan = p.id_postingan and p.id_penulis = $1
        order by pp.created_at desc limit 1) as peringatan,
       json_build_object(
         'suka', (select count(*) from suka s where s.id_postingan = p.id_postingan),
         'komentar', (select count(*) from komentar k where k.id_postingan = p.id_postingan),
         'bagikan', (select count(*) from bagikan b where b.id_postingan = p.id_postingan),
         'sudahSuka', exists (select 1 from suka s where s.id_postingan = p.id_postingan and s.id_user = $1),
         'sudahBagikan', exists (select 1 from bagikan b where b.id_postingan = p.id_postingan and b.id_user = $1)
       ) as interaksi
     from postingan p
     join users u on u.id_user = p.id_penulis
     join roles r on r.id_role = u.id_role
     left join wilayah wp on wp.id_wilayah = p.id_wilayah
     left join wilayah wu on wu.id_wilayah = u.id_wilayah
     where ${kondisi}
     order by p.created_at desc
     limit ${Number(batas)}`,
    [userId, ...params]
  );
}

// opsi lokasi untuk form postingan
export async function opsiLokasiPostingan() {
  return opsiWilayah(await daftarWilayah());
}
