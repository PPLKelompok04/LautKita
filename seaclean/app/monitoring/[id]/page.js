import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { satu } from "@/lib/db";
import { KOLOM_MONITORING } from "@/lib/kolom";
import { getSession } from "@/lib/auth";
import { Kartu, Memuat } from "@/components/admin/Halaman";
import { TombolHapus } from "@/components/admin/Tombol";
import { HalamanAnggota } from "@/components/anggota/Halaman";
import FormMonitoring from "../FormMonitoring";
import { hapusMonitoring } from "../actions";
import { opsiProgram } from "../program";
import { tampilTanggalJam } from "@/lib/validasi/umum";

export const metadata = { title: "Ubah Monitoring - LautKita" };

export default function UbahMonitoringPage({ params }) {
  return (
    <HalamanAnggota judul="Ubah catatan monitoring">
      <Link href="/monitoring" className="text-xs font-semibold text-laut hover:underline">
        ← Kembali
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
  const monitoring = Number.isInteger(id)
    ? await satu(
        `select ${KOLOM_MONITORING} from monitoring_budidaya mb
         where mb.id_monitoring = $1 and mb.id_pencatat = $2 and mb.status in ('MENUNGGU', 'REVISI')`,
        [id, session.user.id]
      )
    : null;
  if (!monitoring) notFound();

  // catatan verifikator terakhir, ditampilkan langsung (dulu hanya lewat notifikasi)
  const revisi =
    monitoring.status === "REVISI"
      ? await satu(
          `select v.catatan, v.created_at as "createdAt", u.nama_lengkap as "namaVerifikator"
           from verifikasi_hasil v join users u on u.id_user = v.id_verifikator
           where v.id_monitoring = $1 and v.keputusan = 'REVISI' order by v.created_at desc limit 1`,
          [monitoring.id]
        )
      : null;

  return (
    <Kartu kanan={<TombolHapus aksi={hapusMonitoring.bind(null, monitoring.id)} konfirmasi="Hapus catatan ini?" />}>
      {monitoring.status === "REVISI" && (
        <div className="flex flex-col gap-0.5 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <p className="font-semibold">Perlu revisi</p>
          {revisi ? (
            <>
              <p className="whitespace-pre-line text-sm">{revisi.catatan}</p>
              <p className="text-amber-800">
                {revisi.namaVerifikator} · {tampilTanggalJam(revisi.createdAt)}
              </p>
            </>
          ) : (
            <p>Perbaiki catatan lalu kirim ulang.</p>
          )}
        </div>
      )}
      <FormMonitoring monitoring={monitoring} program={await opsiProgram(session.user)} />
    </Kartu>
  );
}
