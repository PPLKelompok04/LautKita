import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { query } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { Kartu, Memuat } from "@/components/admin/Halaman";
import { HalamanAnggota } from "@/components/anggota/Halaman";
import KartuPostingan from "@/app/timeline/KartuPostingan";
import { ambilKartu, opsiLokasiPostingan } from "../data";
import { FormKomentar, ItemKomentar } from "./Komentar";

export const metadata = { title: "Postingan - LautKita" };

export default function DetailPostinganPage({ params }) {
  return (
    <HalamanAnggota>
      <Link href="/timeline" className="text-xs font-semibold text-laut hover:underline">
        ← Kembali ke timeline
      </Link>
      <Suspense fallback={<Memuat />}>
        <Isi params={params} />
      </Suspense>
    </HalamanAnggota>
  );
}

async function Isi({ params }) {
  const id = Number((await params).id);
  const session = await getSession();
  const userId = session.user.id;
  const admin = session.user.role === "ADMIN";

  const [p] = Number.isInteger(id) ? await ambilKartu(userId, `p.id_postingan = $2`, [id], 1) : [];
  // postingan yang disembunyikan cuma bisa dilihat penulis dan admin
  if (!p || (p.status !== "TAMPIL" && p.penulisId !== userId && !admin)) notFound();
  const milikSendiri = p.penulisId === userId;
  // komentar utama + balasannya (balasan cuma satu tingkat)
  const komentar = await query(
    `select k.id_komentar as id, k.id_user as "userId", k.isi, k.created_at as "createdAt", json_build_object('nama', u.nama_lengkap) as "user",
       coalesce((select json_agg(json_build_object('id', b.id_komentar, 'userId', b.id_user, 'isi', b.isi,
           'createdAt', b.created_at at time zone 'utc', 'user', json_build_object('nama', ub.nama_lengkap)) order by b.created_at)
         from komentar b join users ub on ub.id_user = b.id_user where b.id_parent = k.id_komentar), '[]') as balasan
     from komentar k join users u on u.id_user = k.id_user
     where k.id_postingan = $1 and k.id_parent is null
     order by k.created_at`,
    [p.id]
  );

  return (
    <>
      <KartuPostingan
        postingan={p}
        milikSendiri={milikSendiri}
        bisaHapus={milikSendiri || admin}
        lokasi={milikSendiri ? await opsiLokasiPostingan() : {}}
      />
      <Kartu judul={`Komentar · ${p.interaksi.komentar}`}>
        {p.status === "TAMPIL" && <FormKomentar postinganId={p.id} />}
        <div className="flex flex-col divide-y divide-garis">
          {komentar.length === 0 && <p className="py-3 text-sm text-redup">Belum ada komentar.</p>}
          {komentar.map((k) => (
            <ItemKomentar key={k.id} komentar={k} postinganId={p.id} userId={userId} bisaHapusSemua={milikSendiri || admin} />
          ))}
        </div>
      </Kartu>
    </>
  );
}
