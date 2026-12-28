import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { CircleCheck, Hourglass, RotateCcw } from "lucide-react";
import { query, satu } from "@/lib/db";
import { KOLOM_MONITORING } from "@/lib/kolom";
import { JumlahData, Judul, Kartu, Lencana, Memuat, Statistik, Tabel, Thumbnail } from "@/components/admin/Halaman";
import { LABEL_JENIS_MONITORING, tingkatHidup } from "@/lib/validasi/monitoring";
import { LABEL_KEPUTUSAN_HASIL, WARNA_KEPUTUSAN_HASIL } from "@/lib/validasi/verifikasiHasil";
import { tampilTanggalJam } from "@/lib/validasi/umum";

export const metadata = { title: "Verifikasi Hasil Budidaya - LautKita" };

const tanggal = (d) => new Date(d).toLocaleDateString("id-ID", { dateStyle: "medium", timeZone: "UTC" });

export default function VerifikasiHasilPage({ searchParams }) {
  return (
    <>
      <Judul judul="Verifikasi Hasil Budidaya" keterangan="Nilai catatan monitoring dari peserta program." />
      <Suspense fallback={<Memuat />}>
        <IsiHalaman searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function IsiHalaman({ searchParams }) {
  const { tab = "menunggu" } = await searchParams;
  await connection();

  const [menunggu, riwayat, { diterima, revisi }] = await Promise.all([
    query(
      `select ${KOLOM_MONITORING}, p.nama_program as "namaProgram", u.nama_lengkap as "namaPencatat"
       from monitoring_budidaya mb
       join program p on p.id_program = mb.id_program
       join users u on u.id_user = mb.id_pencatat
       where mb.status = 'MENUNGGU' order by mb.updated_at`
    ),
    tab === "riwayat"
      ? query(
          `select v.id_verifikasi_hasil as id, v.id_monitoring as "monitoringId", v.keputusan, v.catatan, v.created_at as "createdAt",
             p.nama_program as "namaProgram", u.nama_lengkap as "namaVerifikator"
           from verifikasi_hasil v
           join monitoring_budidaya mb on mb.id_monitoring = v.id_monitoring
           join program p on p.id_program = mb.id_program
           join users u on u.id_user = v.id_verifikator
           order by v.created_at desc limit 100`
        )
      : [],
    satu(
      `select count(*) filter (where status = 'DITERIMA') as diterima, count(*) filter (where status = 'REVISI') as revisi
       from monitoring_budidaya`
    ),
  ]);

  const kelasTab = (aktif) => `rounded-full px-4 py-1.5 text-xs font-semibold ${aktif ? "bg-laut text-white" : "border border-garis bg-white text-teks"}`;

  return (
    <>
      <Statistik
        data={[
          { label: "Menunggu verifikasi", nilai: menunggu.length, ikon: Hourglass, warna: "kuning" },
          { label: "Diterima", nilai: diterima, ikon: CircleCheck, warna: "hijau" },
          { label: "Sedang direvisi", nilai: revisi, ikon: RotateCcw, warna: "ungu" },
        ]}
      />
      <div className="flex gap-2">
        <Link href="/admin/verifikasi-hasil" className={kelasTab(tab !== "riwayat")}>
          Menunggu
        </Link>
        <Link href="/admin/verifikasi-hasil?tab=riwayat" className={kelasTab(tab === "riwayat")}>
          Riwayat
        </Link>
      </div>
      {tab === "riwayat" ? (
        <Kartu judul="Riwayat verifikasi">
          <Tabel kolom={["Program", "Keputusan", "Catatan", "Verifikator", "Waktu"]}>
            {riwayat.map((v) => (
              <tr key={v.id}>
                <td>
                  <Link href={`/admin/verifikasi-hasil/${v.monitoringId}`} className="font-semibold text-laut hover:underline">
                    {v.namaProgram}
                  </Link>
                </td>
                <td>
                  <Lencana warna={WARNA_KEPUTUSAN_HASIL[v.keputusan]}>{LABEL_KEPUTUSAN_HASIL[v.keputusan]}</Lencana>
                </td>
                <td className="max-w-72">{v.catatan}</td>
                <td>{v.namaVerifikator}</td>
                <td>{tampilTanggalJam(v.createdAt)}</td>
              </tr>
            ))}
          </Tabel>
          <JumlahData n={riwayat.length} />
        </Kartu>
      ) : (
        <Kartu judul="Antrean verifikasi">
          <Tabel kolom={["Tanggal", "Program", "Pencatat", "Jenis", "Hidup", "Aksi"]} kosong="Tidak ada catatan yang menunggu">
            {menunggu.map((m) => (
              <tr key={m.id}>
                <td>{tanggal(m.tanggal)}</td>
                <td>
                  <div className="flex items-center gap-3">
                    <Thumbnail src={m.fotoUrl} alt="Foto kondisi" />
                    <span className="font-semibold">{m.namaProgram}</span>
                  </div>
                </td>
                <td>{m.namaPencatat}</td>
                <td>{LABEL_JENIS_MONITORING[m.jenis]}</td>
                <td>
                  {m.jumlahHidup}/{m.jumlahDitanam} ({tingkatHidup(m.jumlahDitanam, m.jumlahHidup)}%)
                </td>
                <td>
                  <Link href={`/admin/verifikasi-hasil/${m.id}`} className="font-semibold text-laut hover:underline">
                    Nilai
                  </Link>
                </td>
              </tr>
            ))}
          </Tabel>
        </Kartu>
      )}
    </>
  );
}
