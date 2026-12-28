import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { CalendarCheck, CalendarClock, CalendarDays, DoorOpen } from "lucide-react";
import { pola, query, satu } from "@/lib/db";
import { KOLOM_KEGIATAN } from "@/lib/kolom";
import { JumlahData, Judul, Kartu, Lencana, Memuat, Pencarian, Statistik, Tabel, Thumbnail } from "@/components/admin/Halaman";
import { TombolHapus } from "@/components/admin/Tombol";
import { LABEL_JENIS_KEGIATAN, LABEL_STATUS_KEGIATAN } from "@/lib/validasi/kegiatan";
import { tampilTanggalJam, tampilWaktuKegiatan } from "@/lib/validasi/umum";
import { hapusKegiatan } from "./actions";

export const metadata = { title: "Kegiatan Komunitas - LautKita" };

const WARNA_STATUS = { DIBUKA: "hijau", DITUTUP: "kuning", SELESAI: "biru", DIBATALKAN: "merah" };

export default function KegiatanPage({ searchParams }) {
  return (
    <>
      <Judul
        judul="Kegiatan komunitas"
        keterangan="Kelola kegiatan seperti bersih pantai dan tanam mangrove."
        tambah={{ href: "/admin/kegiatan/baru", label: "Buat kegiatan" }}
      />
      <Suspense fallback={<Memuat />}>
        <IsiHalaman searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function IsiHalaman({ searchParams }) {
  const { q = "", status = "" } = await searchParams;
  await connection();

  const [data, { total, dibuka, akanDatang, selesai }] = await Promise.all([
    query(
      `select ${KOLOM_KEGIATAN}, w.nama_wilayah as "namaWilayah",
         (select count(*) from pendaftaran_kegiatan pk where pk.id_kegiatan = k.id_kegiatan) as "jumlahPendaftar"
       from kegiatan k left join wilayah w on w.id_wilayah = k.id_wilayah
       where (k.judul ilike $1 or k.lokasi_teks ilike $1) and ($2::text is null or k.status::text = $2)
       order by k.tanggal_mulai desc`,
      [pola(q), LABEL_STATUS_KEGIATAN[status] ? status : null]
    ),
    satu(
      `select count(*) as total,
         count(*) filter (where status = 'DIBUKA') as dibuka,
         count(*) filter (where tanggal_mulai >= (now() at time zone 'utc') and status <> 'DIBATALKAN') as "akanDatang",
         count(*) filter (where status = 'SELESAI') as selesai
       from kegiatan`
    ),
  ]);

  return (
    <>
      <Statistik
        data={[
          { label: "Total kegiatan", nilai: total, ikon: CalendarDays },
          { label: "Pendaftaran dibuka", nilai: dibuka, ikon: DoorOpen, warna: "hijau" },
          { label: "Akan datang", nilai: akanDatang, ikon: CalendarClock, warna: "kuning" },
          { label: "Selesai", nilai: selesai, ikon: CalendarCheck, warna: "ungu" },
        ]}
      />
      <Kartu judul="Daftar kegiatan">
        <Pencarian action="/admin/kegiatan" q={q} placeholder="Cari nama kegiatan atau lokasi">
          <div className="w-52">
            <select name="status" defaultValue={status} className="min-h-[38px] w-full rounded-[10px] border border-garis bg-white px-3 text-xs">
              <option value="">Semua status</option>
              {Object.entries(LABEL_STATUS_KEGIATAN).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </Pencarian>
        <Tabel kolom={["Kegiatan", "Jenis", "Lokasi & jadwal", "Peserta", "Status", "Aksi"]}>
          {data.map((k) => (
            <tr key={k.id}>
              <td>
                <div className="flex items-center gap-3">
                  <Thumbnail src={k.fotoUrl} alt={`Poster ${k.judul}`} />
                  <span className="font-semibold">{k.judul}</span>
                </div>
              </td>
              <td>{LABEL_JENIS_KEGIATAN[k.jenis]}</td>
              <td>
                <p className="font-semibold">{[k.namaLokasi, k.namaWilayah].filter(Boolean).join(", ")}</p>
                <p className="text-redup">{tampilWaktuKegiatan(k.tanggal)}</p>
              </td>
              <td className="font-semibold">{k.jumlahPendaftar} peserta</td>
              <td>
                <Lencana warna={WARNA_STATUS[k.status]}>{LABEL_STATUS_KEGIATAN[k.status]}</Lencana>
              </td>
              <td className="whitespace-nowrap font-semibold text-laut">
                <Link href={`/admin/kegiatan/${k.id}`} className="hover:underline">
                  Edit
                </Link>
                {" · "}
                <TombolHapus
                  aksi={hapusKegiatan.bind(null, k.id)}
                  konfirmasi={`Hapus kegiatan "${k.judul}"?`}
                  className="font-semibold text-laut hover:underline"
                />
              </td>
            </tr>
          ))}
        </Tabel>
        <JumlahData n={data.length} total={total} />
      </Kartu>
    </>
  );
}
