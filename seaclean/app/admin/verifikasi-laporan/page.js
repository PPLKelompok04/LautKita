import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { CircleCheck, CircleX, Hourglass } from "lucide-react";
import { query, satu } from "@/lib/db";
import { DARI_LAPORAN, KOLOM_LAPORAN } from "@/lib/kolom";
import { JumlahData, Judul, Kartu, Lencana, Memuat, Statistik, Tabel, Thumbnail, kode } from "@/components/admin/Halaman";
import { namaPelapor } from "@/lib/validasi/laporan";
import { tampilTanggalJam } from "@/lib/validasi/umum";

export const metadata = { title: "Verifikasi Laporan - LautKita" };

export default function VerifikasiLaporanPage({ searchParams }) {
  return (
    <>
      <Judul judul="Verifikasi laporan" keterangan="Cek laporan pencemaran yang masuk sebelum ditindaklanjuti." />
      <Suspense fallback={<Memuat />}>
        <IsiHalaman searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function IsiHalaman({ searchParams }) {
  const { tab = "menunggu", keputusan = "" } = await searchParams;
  const filter = ["VALID", "DITOLAK"].includes(keputusan) ? keputusan : "";
  await connection();

  const [menunggu, riwayat, { jumlahValid, jumlahDitolak }] = await Promise.all([
    query(`select ${KOLOM_LAPORAN} ${DARI_LAPORAN} where lp.status = 'MENUNGGU' order by lp.created_at`),
    tab === "riwayat"
      ? query(
          `select v.id_verifikasi as id, v.keputusan, v.catatan_verifikator as catatan, v.created_at as "createdAt",
             v.id_laporan as "laporanId", lp.judul, u.nama_lengkap as "namaVerifikator"
           from verifikasi_laporan v
           join laporan_pencemaran lp on lp.id_laporan = v.id_laporan
           join users u on u.id_user = v.id_verifikator
           where ($1::text is null or v.keputusan::text = $1)
           order by v.created_at desc limit 100`,
          [filter || null]
        )
      : [],
    satu(
      `select count(*) filter (where keputusan = 'VALID') as "jumlahValid", count(*) filter (where keputusan = 'DITOLAK') as "jumlahDitolak"
       from verifikasi_laporan`
    ),
  ]);

  const kelasTab = (aktif) => `rounded-full px-4 py-1.5 text-xs font-semibold ${aktif ? "bg-laut text-white" : "border border-garis bg-white text-teks"}`;

  return (
    <>
      <Statistik
        data={[
          { label: "Menunggu verifikasi", nilai: menunggu.length, ikon: Hourglass, warna: "kuning" },
          { label: "Dinyatakan valid", nilai: jumlahValid, ikon: CircleCheck, warna: "hijau" },
          { label: "Ditolak", nilai: jumlahDitolak, ikon: CircleX, warna: "merah" },
        ]}
      />
      <div className="flex gap-2">
        <Link href="/admin/verifikasi-laporan" className={kelasTab(tab !== "riwayat")}>
          Menunggu
        </Link>
        <Link href="/admin/verifikasi-laporan?tab=riwayat" className={kelasTab(tab === "riwayat")}>
          Riwayat
        </Link>
      </div>
      {tab === "riwayat" ? (
        <Kartu judul="Riwayat verifikasi">
          <div className="flex gap-2">
            {[["", "Semua"], ["VALID", "Valid"], ["DITOLAK", "Ditolak"]].map(([nilai, label]) => (
              <Link
                key={label}
                href={`/admin/verifikasi-laporan?tab=riwayat${nilai ? `&keputusan=${nilai}` : ""}`}
                className={kelasTab(filter === nilai)}
              >
                {label}
              </Link>
            ))}
          </div>
          <Tabel kolom={["Laporan", "Keputusan", "Catatan", "Verifikator", "Waktu"]}>
            {riwayat.map((v) => (
              <tr key={v.id}>
                <td>
                  <Link href={`/admin/verifikasi-laporan/${v.laporanId}`} className="font-semibold text-laut hover:underline">
                    {kode("LP", v.laporanId)}
                  </Link>
                  <p>{v.judul}</p>
                </td>
                <td>
                  <Lencana warna={v.keputusan === "VALID" ? "hijau" : "merah"}>{v.keputusan === "VALID" ? "Valid" : "Ditolak"}</Lencana>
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
          <Tabel kolom={["Kode", "Laporan", "Pelapor", "Masuk", "Aksi"]} kosong="Tidak ada laporan yang menunggu">
            {menunggu.map((l) => (
              <tr key={l.id}>
                <td className="font-semibold text-laut">{kode("LP", l.id)}</td>
                <td>
                  <div className="flex items-center gap-3">
                    <Thumbnail src={l.fotoUrl} alt={`Foto bukti ${l.judul}`} />
                    <div>
                      <p className="font-semibold">{l.judul}</p>
                      <p className="text-redup">{l.kategori.nama}</p>
                    </div>
                  </div>
                </td>
                <td>{namaPelapor(l)}</td>
                <td>{tampilTanggalJam(l.createdAt)}</td>
                <td>
                  <Link href={`/admin/verifikasi-laporan/${l.id}`} className="font-semibold text-laut hover:underline">
                    Verifikasi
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