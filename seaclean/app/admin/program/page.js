import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck, Sprout, Trash2, Users } from "lucide-react";
import { pola, query, satu } from "@/lib/db";
import { JUMLAH_PESERTA_PROGRAM, KOLOM_PROGRAM } from "@/lib/kolom";
import { JumlahData, Judul, Kartu, kode, Lencana, Memuat, Pencarian, PesanInfo, Tabel, Thumbnail } from "@/components/admin/Halaman";
import { TombolHapus } from "@/components/admin/Tombol";
import { kelasTombolKedua } from "@/components/admin/kelas";
import { LABEL_STATUS_PROGRAM } from "@/lib/validasi/program";
import { hapusProgram } from "./actions";
import FormProgram from "./FormProgram";

export const metadata = { title: "Program Budidaya - LautKita" };

const WARNA_STATUS_PROGRAM = { DRAF: "slate", SEGERA_HADIR: "kuning", DIBUKA: "hijau", BERJALAN: "biru", SELESAI: "slate" };

export default function ProgramPage({ searchParams }) {
  return (
    <>
      <Judul
        judul="Program budidaya"
        keterangan="Atur program, jadwal, kapasitas peserta, dan target rehabilitasi pesisir."
        tambah={{ href: "/admin/program", label: "Tambah program" }}
      />
      <Suspense fallback={<Memuat />}>
        <IsiHalaman searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function IsiHalaman({ searchParams }) {
  const { q = "", pilih } = await searchParams;
  const idPilih = Number(pilih);

  const [daftar, dipilih, daftarLokasi, daftarSpesies] = await Promise.all([
    query(
      `select ${KOLOM_PROGRAM}, ${JUMLAH_PESERTA_PROGRAM}, l.nama_lokasi as "namaLokasi", w.nama_wilayah as "namaWilayah"
       from program p
       join lokasi_budidaya l on l.id_lokasi = p.id_lokasi
       left join wilayah w on w.id_wilayah = l.id_wilayah
       where p.nama_program ilike $1 or l.nama_lokasi ilike $1
       order by p.tanggal_mulai desc`,
      [pola(q)]
    ),
    Number.isInteger(idPilih) && idPilih > 0
      ? satu(
          `select ${KOLOM_PROGRAM}, ${JUMLAH_PESERTA_PROGRAM},
             json_build_object('namaLokal', s.nama_lokal, 'namaIlmiah', s.nama_ilmiah) as spesies
           from program p join spesies s on s.id_spesies = p.id_spesies
           where p.id_program = $1`,
          [idPilih]
        )
      : null,
    query(`select id_lokasi as id, nama_lokasi as nama, jenis_budidaya as ekosistem, latitude, longitude from lokasi_budidaya order by nama_lokasi`),
    query(
      `select id_spesies as id, nama_lokal as "namaLokal", nama_ilmiah as "namaIlmiah", golongan as ekosistem
       from spesies where is_active order by nama_lokal`
    ),
  ]);

  return (
    <div className="flex flex-col items-start gap-4 lg:flex-row">
      <div className="flex w-full flex-col gap-3 lg:w-[360px] lg:shrink-0">
        <Kartu judul={`Semua program · ${daftar.length}`}>
          <Pencarian action="/admin/program" q={q} placeholder="Cari nama program atau lokasi" />
          <Tabel kolom={["Program", "Peserta", "Aksi"]}>
            {daftar.map((p) => (
              <tr key={p.id} className={p.id === dipilih?.id ? "bg-laut-muda" : ""}>
                <td>
                  <div className="flex items-start gap-3">
                    <Thumbnail src={p.fotoUrl} alt={`Foto ${p.nama}`} />
                    <div className="font-semibold">
                      <p>{p.nama}</p>
                      <p className="font-normal text-redup">{[p.namaLokasi, p.namaWilayah].filter(Boolean).join(", ")}</p>
                      <p className="font-normal text-redup">{LABEL_STATUS_PROGRAM[p.status]}</p>
                    </div>
                  </div>
                </td>
                <td>
                  {p.jumlahPeserta}/{p.kuotaPeserta}
                </td>
                <td className="whitespace-nowrap font-semibold text-laut">
                  <Link href={`/admin/program?pilih=${p.id}`} className="hover:underline">
                    Edit
                  </Link>
                  {p.status === "DRAF" && (
                    <>
                      {" · "}
                      <TombolHapus
                        aksi={hapusProgram.bind(null, p.id)}
                        konfirmasi={`Hapus program draf "${p.nama}" secara permanen?`}
                        className="font-semibold text-laut hover:underline"
                      />
                    </>
                  )}
                </td>
              </tr>
            ))}
          </Tabel>
          <JumlahData n={daftar.length} />
        </Kartu>

        {dipilih && (
          <Kartu judul="Ringkasan program terpilih">
            {dipilih.fotoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={dipilih.fotoUrl} alt="" className="h-36 w-full rounded-[14px] object-cover" />
            )}
            <div className="flex items-center justify-between">
              <Lencana warna={WARNA_STATUS_PROGRAM[dipilih.status]}>
                <Sprout size={13} />
                {LABEL_STATUS_PROGRAM[dipilih.status]}
              </Lencana>
              <span className="text-[11px] text-redup">{kode("PRG", dipilih.id)}</span>
            </div>
            <p className="flex items-center gap-2 text-xs text-redup">
              <Users size={14} /> {Math.max(dipilih.kuotaPeserta - dipilih.jumlahPeserta, 0)} dari {dipilih.kuotaPeserta} kursi tersedia
            </p>
            <p className="flex items-center gap-2 text-xs text-redup">
              <Sprout size={14} /> Target {dipilih.targetBibit.toLocaleString("id-ID")} bibit · {dipilih.spesies.namaLokal}
            </p>
            {dipilih.dokumenUrl && (
              <a href={dipilih.dokumenUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-laut hover:underline">
                Lihat dokumen program (PDF)
              </a>
            )}
          </Kartu>
        )}

        <PesanInfo judul="Lindungi data program aktif" ikon={ShieldCheck}>
          Hanya program berstatus Draf yang bisa dihapus. Program yang sudah berjalan cukup diubah statusnya jadi
          Selesai agar riwayatnya tetap tersedia.
        </PesanInfo>
      </div>

      <div className="flex w-full min-w-0 flex-1 flex-col gap-3">
        <Kartu
          judul={dipilih ? "Edit program budidaya" : "Tambah program budidaya"}
          kanan={
            dipilih && (
              <Lencana warna="biru">
                <Sprout size={13} />
                {kode("PRG", dipilih.id)}
              </Lencana>
            )
          }
        >
          <FormProgram key={dipilih?.id ?? "baru"} program={dipilih} daftarLokasi={daftarLokasi} daftarSpesies={daftarSpesies} />
        </Kartu>

        {dipilih?.status === "DRAF" && (
          <Kartu judul="Hapus program draf">
            <p className="text-[13px] text-redup">{dipilih.nama} masih berstatus draf. Hapus draf ini secara permanen?</p>
            <div className="flex gap-2">
              <Link href="/admin/program" className={`${kelasTombolKedua} flex-1`}>
                Batal
              </Link>
              <TombolHapus
                aksi={hapusProgram.bind(null, dipilih.id)}
                konfirmasi={`Hapus program draf "${dipilih.nama}" secara permanen?`}
                className={`${kelasTombolKedua} flex-1 text-red-600`}
              >
                <Trash2 size={18} /> Hapus draf
              </TombolHapus>
            </div>
          </Kartu>
        )}
      </div>
    </div>
  );
}
