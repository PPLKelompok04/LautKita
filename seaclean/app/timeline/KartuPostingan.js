"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Repeat2, TriangleAlert } from "lucide-react";
import { Lencana } from "@/components/admin/Halaman";
import { TombolHapus } from "@/components/admin/Tombol";
import { tampilTanggalJam } from "@/lib/validasi/umum";
import { LABEL_KATEGORI_POSTINGAN } from "@/lib/validasi/postingan";
import BarInteraksi from "@/app/postingan/BarInteraksi";
import { hapusPostingan } from "./actions";
import FormPostingan from "./FormPostingan";

// `dibagikan` diisi kalau kartu ini repost: { nama, keterangan }
// `lokasi` = opsi wilayah untuk form edit
export default function KartuPostingan({ postingan: p, milikSendiri, bisaHapus, dibagikan, lokasi }) {
  const [edit, setEdit] = useState(false);

  if (edit) return <FormPostingan postingan={p} lokasi={lokasi} onSelesai={() => setEdit(false)} />;

  return (
    <article className="flex flex-col gap-3 rounded-2xl border border-garis bg-white p-4">
      {dibagikan && (
        <div className="-mb-1 flex flex-col gap-1 border-b border-garis pb-2">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-redup">
            <Repeat2 size={14} />
            {dibagikan.nama} membagikan
          </p>
          {dibagikan.keterangan && <p className="text-sm text-teks">{dibagikan.keterangan}</p>}
        </div>
      )}
      <div className="flex items-start gap-3">
        {p.penulis.fotoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.penulis.fotoUrl} alt="" className="size-11 rounded-full object-cover" />
        ) : (
          <div className="flex size-11 items-center justify-center rounded-full bg-laut text-sm font-bold text-white">
            {p.penulis.nama[0]}
          </div>
        )}
        <div className="flex flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[15px] font-semibold text-teks">{p.penulis.nama}</p>
            <Lencana warna="biru">{p.penulis.role.nama}</Lencana>
          </div>
          <p className="text-xs text-redup">{tampilTanggalJam(p.createdAt)}</p>
          <div className="flex flex-wrap items-center gap-1.5">
            {p.kategori && p.kategori !== "UMUM" && (
              <Link href={`/timeline?kategori=${p.kategori}`} className="hover:opacity-80">
                <Lencana warna="hijau">{LABEL_KATEGORI_POSTINGAN[p.kategori]}</Lencana>
              </Link>
            )}
            {p.lokasi && (
              <span className="inline-flex w-fit items-center gap-1 rounded-full bg-laut-muda px-2 py-0.5 text-xs text-laut-tua">
                <MapPin size={12} />
                {p.lokasi.nama}, {p.lokasi.provinsi}
              </span>
            )}
          </div>
        </div>
        {p.status === "DISEMBUNYIKAN" && <Lencana warna="merah">Disembunyikan admin</Lencana>}
      </div>
      {/* pesan peringatan admin, hanya terlihat oleh penulis (data hanya dikirim untuk penulis) */}
      {milikSendiri && p.peringatan && (
        <div className="flex gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <TriangleAlert size={16} className="mt-0.5 shrink-0" />
          <p>
            <span className="font-semibold">Peringatan dari admin:</span> {p.peringatan}
          </p>
        </div>
      )}
      <p className="whitespace-pre-line text-sm leading-relaxed text-teks">{p.isi}</p>
      {p.gambarUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.gambarUrl} alt="" className="max-h-96 w-full rounded-xl object-cover" />
      )}
      {p.tag.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {p.tag.map((t) => (
            <Link key={t} href={`/timeline?tag=${encodeURIComponent(t)}`} className="text-xs font-semibold text-laut hover:underline">
              #{t}
            </Link>
          ))}
        </div>
      )}
      {p.status === "TAMPIL" && <BarInteraksi postingan={p} />}
      {(milikSendiri || bisaHapus) && (
        <div className="flex gap-4 border-t border-garis pt-2 text-xs">
          {milikSendiri && (
            <button type="button" onClick={() => setEdit(true)} className="font-semibold text-laut hover:underline">
              Edit
            </button>
          )}
          {bisaHapus && <TombolHapus aksi={hapusPostingan.bind(null, p.id)} konfirmasi="Hapus postingan ini?" />}
        </div>
      )}
    </article>
  );
}
