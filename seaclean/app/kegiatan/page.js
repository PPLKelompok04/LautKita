import { Suspense } from "react";
import { connection } from "next/server";
import { CalendarDays, MapPin, Users } from "lucide-react";
import { query } from "@/lib/db";
import { KOLOM_KEGIATAN } from "@/lib/kolom";
import { getSession } from "@/lib/auth";
import { Kartu, Lencana, Memuat } from "@/components/admin/Halaman";
import { HalamanAnggota } from "@/components/anggota/Halaman";
import { LABEL_JENIS_KEGIATAN, LABEL_STATUS_KEGIATAN } from "@/lib/validasi/kegiatan";
import { LABEL_KEHADIRAN, WARNA_KEHADIRAN } from "@/lib/validasi/pendaftaranKegiatan";
import { tampilTanggalJam } from "@/lib/validasi/umum";
import TombolDaftar from "./TombolDaftar";

export const metadata = { title: "Kegiatan Komunitas - LautKita" };

export default function KegiatanAnggotaPage() {
  return (
    <HalamanAnggota judul="Kegiatan komunitas" keterangan="Ikut aksi bersih pantai, tanam mangrove, dan kegiatan lainnya.">
      <Suspense fallback={<Memuat />}>
        <Isi />
      </Suspense>
    </HalamanAnggota>
  );
}

async function Isi() {
  await connection();
  const session = await getSession();

  const [daftar, diikuti] = await Promise.all([
    query(
      `select ${KOLOM_KEGIATAN}, w.nama_wilayah as "namaWilayah",
         (select count(*) from pendaftaran_kegiatan pk where pk.id_kegiatan = k.id_kegiatan) as "jumlahPendaftar",
         saya.kehadiran as "kehadiranSaya"
       from kegiatan k
       left join wilayah w on w.id_wilayah = k.id_wilayah
       left join pendaftaran_kegiatan saya on saya.id_kegiatan = k.id_kegiatan and saya.id_user = $1
       where k.tanggal_mulai >= (now() at time zone 'utc') and k.status in ('DIBUKA', 'PENUH')
       order by k.tanggal_mulai`,
      [session.user.id]
    ),
    query(
      `select pk.id_pendaftaran as id, pk.kehadiran, k.judul, k.tanggal_mulai as tanggal, k.lokasi_teks as "namaLokasi"
       from pendaftaran_kegiatan pk join kegiatan k on k.id_kegiatan = pk.id_kegiatan
       where pk.id_user = $1
       order by k.tanggal_mulai desc`,
      [session.user.id]
    ),
  ]);

  return (
    <>
      {daftar.length === 0 && <p className="text-sm text-redup">Belum ada kegiatan yang dibuka.</p>}
      {daftar.map((k) => {
        const terdaftar = k.kehadiranSaya != null;
        return (
          <article key={k.id} className="flex flex-col gap-3 rounded-2xl border border-garis bg-white p-4 sm:flex-row">
            {k.fotoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={k.fotoUrl} alt="" className="h-32 w-full rounded-xl object-cover sm:w-44" />
            )}
            <div className="flex flex-1 flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Lencana warna="biru">{LABEL_JENIS_KEGIATAN[k.jenis]}</Lencana>
                <Lencana warna={k.status === "PENUH" ? "kuning" : "hijau"}>{LABEL_STATUS_KEGIATAN[k.status]}</Lencana>
                {terdaftar && <Lencana warna="hijau">Kamu terdaftar</Lencana>}
              </div>
              <h2 className="text-base font-bold text-teks">{k.judul}</h2>
              {k.deskripsi && <p className="line-clamp-2 text-xs text-redup">{k.deskripsi}</p>}
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-teks">
                <span className="inline-flex items-center gap-1">
                  <CalendarDays size={14} /> {tampilTanggalJam(k.tanggal)}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin size={14} /> {[k.namaLokasi, k.namaWilayah].filter(Boolean).join(", ")}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users size={14} /> {k.jumlahPendaftar}/{k.kuota} peserta
                </span>
              </div>
              <div>
                <TombolDaftar
                  kegiatanId={k.id}
                  terdaftar={terdaftar}
                  bisaDaftar={k.status === "DIBUKA"}
                  sudahAbsen={terdaftar && k.kehadiranSaya !== "BELUM"}
                />
              </div>
            </div>
          </article>
        );
      })}

      <Kartu judul="Kegiatan yang saya ikuti">
        {diikuti.length === 0 && <p className="pb-2 text-sm text-redup">Belum ada.</p>}
        <div className="flex flex-col divide-y divide-garis">
          {diikuti.map((d) => (
            <div key={d.id} className="flex items-center justify-between gap-3 py-2.5">
              <div>
                <p className="text-sm font-semibold text-teks">{d.judul}</p>
                <p className="text-[11px] text-redup">
                  {tampilTanggalJam(d.tanggal)} · {d.namaLokasi}
                </p>
              </div>
              <Lencana warna={WARNA_KEHADIRAN[d.kehadiran]}>{LABEL_KEHADIRAN[d.kehadiran]}</Lencana>
            </div>
          ))}
        </div>
      </Kartu>
    </>
  );
}
