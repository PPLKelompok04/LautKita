import Link from "next/link";
import { Suspense } from "react";
import { query, satu } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Memuat } from "@/components/admin/Halaman";
import NavAnggota from "@/components/anggota/NavAnggota";
import { ambilKartu, opsiLokasiPostingan } from "@/app/postingan/data";
import { LABEL_KATEGORI_POSTINGAN } from "@/lib/validasi/postingan";
import FormPostingan from "./FormPostingan";
import KartuPostingan from "./KartuPostingan";

export const metadata = { title: "Timeline - LautKita" };

export default function TimelinePage({ searchParams }) {
  return (
    <div className="flex-1 bg-latar">
      <NavAnggota />
      <main className="mx-auto flex max-w-xl flex-col gap-4 px-4 pb-24 pt-5">
        <Suspense fallback={<Memuat />}>
          <Feed searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function Feed({ searchParams }) {
  const [{ tag = "", kategori = "" }, session] = await Promise.all([searchParams, getSession()]);
  // -1 kalau belum login
  const userId = session?.user?.id ?? -1;
  const admin = session?.user?.role === "ADMIN";

  // filter #tag dan kategori (PBI-06), bisa digabung
  const filter = [tag ? tag.toLowerCase() : null, LABEL_KATEGORI_POSTINGAN[kategori] ? kategori : null];
  // tag & kategori = nomor parameter query
  const saring = (tag, kategori) => `(${tag}::text is null or exists (select 1 from postingan_tag pt join tag t on t.id_tag = pt.id_tag
      where pt.id_postingan = p.id_postingan and t.nama_tag = ${tag}))
    and (${kategori}::text is null or p.kategori::text = ${kategori})`;

  const [daftar, repost, topikPopuler, lokasi, saya] = await Promise.all([
    // penulis tetap bisa lihat postingannya
    ambilKartu(userId, `(p.status_publikasi = 'TAMPIL' or p.id_penulis = $1) and ${saring("$2", "$3")}`, filter),
    query(
      `select b.id_bagikan as id, b.id_postingan as "postinganId", b.keterangan, b.created_at as "createdAt", u.nama_lengkap as nama
       from bagikan b join users u on u.id_user = b.id_user join postingan p on p.id_postingan = b.id_postingan
       where p.status_publikasi = 'TAMPIL' and ${saring("$1", "$2")}
       order by b.created_at desc limit 20`,
      filter
    ),
    // tag terpopuler
    query(
      `select t.nama_tag as nama from tag t
       order by (select count(*) from postingan_tag pt where pt.id_tag = t.id_tag) desc, t.id_tag limit 6`
    ),
    opsiLokasiPostingan(),
    session?.user ? satu(`select id_wilayah as "wilayahId" from users where id_user = $1`, [userId]) : null,
  ]);
  // kartu untuk postingan yang dibagikan ulang
  const idRepost = [...new Set(repost.map((b) => b.postinganId))];
  const kartuRepost = idRepost.length ? await ambilKartu(userId, `p.id_postingan = any($2::int[])`, [idRepost], idRepost.length) : [];
  const dibagikan = repost.map((b) => ({ ...b, postingan: kartuRepost.find((p) => p.id === b.postinganId) }));

  // postingan asli + yang dibagikan ulang, urut dari yang terbaru
  const feed = [
    ...daftar.map((p) => ({ kunci: `p${p.id}`, waktu: p.createdAt, postingan: p })),
    ...dibagikan.map((b) => ({
      kunci: `b${b.id}`,
      waktu: b.createdAt,
      postingan: b.postingan,
      dibagikan: { nama: b.nama, keterangan: b.keterangan },
    })),
  ].sort((a, b) => b.waktu - a.waktu);

  const chip = (aktif) =>
    `whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-semibold ${aktif ? "bg-laut text-white" : "bg-white text-teks border border-garis"}`;
  // link filter dengan mempertahankan filter lain yang sedang aktif
  const tautan = (ubah) => {
    const q = new URLSearchParams({ ...(tag && { tag }), ...(kategori && { kategori }), ...ubah });
    for (const [k, v] of [...q]) if (!v) q.delete(k);
    return q.size ? `/timeline?${q}` : "/timeline";
  };

  return (
    <>
      <nav className="-mx-4 flex gap-2 overflow-x-auto px-4">
        <Link href={tautan({ kategori: "" })} className={chip(!kategori)}>
          Semua kategori
        </Link>
        {Object.entries(LABEL_KATEGORI_POSTINGAN)
          .filter(([k]) => k !== "UMUM")
          .map(([k, label]) => (
            <Link key={k} href={tautan({ kategori: k })} className={chip(kategori === k)}>
              {label}
            </Link>
          ))}
      </nav>
      <nav className="-mx-4 flex gap-2 overflow-x-auto px-4">
        <Link href={tautan({ tag: "" })} className={chip(!tag)}>
          Semua topik
        </Link>
        {topikPopuler.map((t) => (
          <Link key={t.nama} href={tautan({ tag: t.nama })} className={chip(tag === t.nama)}>
            #{t.nama}
          </Link>
        ))}
      </nav>
      <FormPostingan lokasi={lokasi} lokasiAwal={saya?.wilayahId} />
      {feed.length === 0 && <p className="text-center text-sm text-redup">Belum ada postingan.</p>}
      {feed.map(({ kunci, postingan: p, dibagikan }) => (
        <KartuPostingan
          key={kunci}
          postingan={p}
          dibagikan={dibagikan}
          // kartu repost tidak menampilkan Edit/Hapus, supaya postingan asli tidak terhapus dari repost
          milikSendiri={!dibagikan && p.penulisId === userId}
          bisaHapus={!dibagikan && (p.penulisId === userId || admin)}
          lokasi={lokasi}
        />
      ))}
    </>
  );
}
