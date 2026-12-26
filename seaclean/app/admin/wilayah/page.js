import Link from "next/link";
import { Suspense } from "react";
import { pola, query } from "@/lib/db";
import { KOLOM_WILAYAH } from "@/lib/kolom";
import { Judul, Kartu, Memuat, Pencarian, Tabel } from "@/components/admin/Halaman";
import { TombolHapus } from "@/components/admin/Tombol";
import { hapusWilayah } from "./actions";

export const metadata = { title: "Wilayah - LautKita" };

export default function WilayahPage({ searchParams }) {
  return (
    <>
      <Judul
        judul="Wilayah"
        keterangan="Wilayah yang dipakai pengguna, lokasi budidaya, kegiatan, dan titik rawan abrasi."
        tambah={{ href: "/admin/wilayah/baru", label: "Tambah Wilayah" }}
      />
      <Suspense fallback={<Memuat />}>
        <DaftarWilayah searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function DaftarWilayah({ searchParams }) {
  const { q = "" } = await searchParams;
  const data = await query(
    `select ${KOLOM_WILAYAH} from wilayah w
     where w.nama_wilayah ilike $1 or w.kabupaten_kota ilike $1 or w.provinsi ilike $1
     order by w.provinsi, w.nama_wilayah`,
    [pola(q)]
  );

  return (
    <Kartu judul="Daftar wilayah">
      <Pencarian action="/admin/wilayah" q={q} placeholder="Cari wilayah, kab/kota, provinsi..." />
      <Tabel kolom={["Wilayah", "Kabupaten/Kota", "Provinsi", ""]}>
        {data.map((w) => (
          <tr key={w.id}>
            <td className="font-medium">{w.nama}</td>
            <td className="text-slate-600">{w.kabupatenKota}</td>
            <td className="text-slate-600">{w.provinsi}</td>
            <td className="space-x-3 whitespace-nowrap">
              <Link href={`/admin/wilayah/${w.id}`} className="font-semibold text-laut hover:underline">
                Edit
              </Link>
              <TombolHapus aksi={hapusWilayah.bind(null, w.id)} konfirmasi={`Hapus wilayah "${w.nama}"?`} />
            </td>
          </tr>
        ))}
      </Tabel>
    </Kartu>
  );
}
