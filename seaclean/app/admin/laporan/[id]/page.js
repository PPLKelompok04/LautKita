import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { satu } from "@/lib/db";
import { DARI_LAPORAN, KOLOM_LAPORAN } from "@/lib/kolom";
import { Kartu, Memuat } from "@/components/admin/Halaman";
import { TombolHapus } from "@/components/admin/Tombol";
import RincianLaporan from "@/components/laporan/RincianLaporan";
import { hapusLaporanAdmin } from "../actions";

export const metadata = { title: "Detail Laporan - LautKita" };

export default function DetailLaporanAdminPage({ params }) {
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <Link href="/admin/laporan" className="text-xs font-semibold text-laut hover:underline">
        ← Kembali ke daftar laporan
      </Link>
      <Suspense fallback={<Memuat />}>
        <Isi params={params} />
      </Suspense>
    </div>
  );
}

async function Isi({ params }) {
  const id = Number((await params).id);
  const laporan = Number.isInteger(id) ? await satu(`select ${KOLOM_LAPORAN} ${DARI_LAPORAN} where lp.id_laporan = $1`, [id]) : null;
  if (!laporan) notFound();

  return (
    <Kartu
      kanan={
        <TombolHapus aksi={hapusLaporanAdmin.bind(null, laporan.id)} konfirmasi="Hapus laporan ini? Gunakan untuk laporan spam atau dobel.">
          Hapus laporan
        </TombolHapus>
      }
    >
      <RincianLaporan laporan={laporan} />
    </Kartu>
  );
}
