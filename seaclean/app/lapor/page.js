import Link from "next/link";
import { Suspense } from "react";
import { query } from "@/lib/db";
import { DARI_LAPORAN, KOLOM_LAPORAN } from "@/lib/kolom";
import { getSession } from "@/lib/auth";
import { daftarLokasiBudidaya } from "@/lib/lokasi";
import { Kartu, Lencana, Memuat, kode } from "@/components/admin/Halaman";
import { HalamanAnggota } from "@/components/anggota/Halaman";
import { LABEL_STATUS_LAPORAN, WARNA_STATUS_LAPORAN } from "@/lib/validasi/laporan";
import { tampilTanggalJam } from "@/lib/validasi/umum";
import FormLaporan from "./FormLaporan";

export const metadata = { title: "Lapor Pencemaran - LautKita" };

export default function LaporPage() {
  return (
    <HalamanAnggota judul="Lapor pencemaran" keterangan="Laporkan sampah, limbah, tumpahan minyak, atau pukat harimau yang kamu temukan.">
      <Suspense fallback={<Memuat />}>
        <Isi />
      </Suspense>
    </HalamanAnggota>
  );
}

async function Isi() {
  const session = await getSession();
  const [kategori, milikSaya, lokasiBudidaya] = await Promise.all([
    query(`select id_kategori as id, nama_kategori as nama from kategori_pencemaran where is_active order by nama_kategori`),
    query(`select ${KOLOM_LAPORAN} ${DARI_LAPORAN} where lp.id_pelapor = $1 order by lp.created_at desc`, [session.user.id]),
    daftarLokasiBudidaya(),
  ]);

  return (
    <>
      <Kartu judul="Buat laporan baru">
        <FormLaporan kategori={Object.fromEntries(kategori.map((k) => [k.id, k.nama]))} lokasiBudidaya={lokasiBudidaya} />
      </Kartu>
      <Kartu judul="Laporan saya" kanan={<span className="text-xs text-redup">{milikSaya.length} laporan</span>}>
        {milikSaya.length === 0 && <p className="pb-2 text-sm text-redup">Kamu belum pernah membuat laporan.</p>}
        <div className="flex flex-col divide-y divide-garis">
          {milikSaya.map((l) => (
            <Link key={l.id} href={`/lapor/${l.id}`} className="flex items-center justify-between gap-3 py-3 hover:bg-latar">
              <div className="min-w-0">
                <p className="text-[11px] text-redup">
                  {kode("LP", l.id)} · {l.kategori.nama} · {tampilTanggalJam(l.createdAt)}
                </p>
                <p className="truncate text-sm font-semibold text-teks">{l.judul}</p>
              </div>
              <Lencana warna={WARNA_STATUS_LAPORAN[l.status]}>{LABEL_STATUS_LAPORAN[l.status]}</Lencana>
            </Link>
          ))}
        </div>
      </Kartu>
    </>
  );
}
