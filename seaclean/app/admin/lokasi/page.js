import Link from "next/link";
import { Suspense } from "react";
import { Fish, MapPin, Shell, TreePalm } from "lucide-react";
import { pola, query } from "@/lib/db";
import { KOLOM_LOKASI } from "@/lib/kolom";
import { JumlahData, Judul, Kartu, Lencana, Memuat, Pencarian, Statistik, Tabel, Thumbnail } from "@/components/admin/Halaman";
import { TombolHapus } from "@/components/admin/Tombol";
import { LABEL_EKOSISTEM } from "@/lib/validasi/lokasi";
import { hapusLokasi } from "./actions";

export const metadata = { title: "Lokasi Budidaya - LautKita" };

export default function LokasiPage({ searchParams }) {
  return (
    <>
      <Judul
        judul="Lokasi budidaya & zona"
        keterangan="Lokasi budidaya terumbu karang, ikan, dan mangrove beserta pembagian zonanya."
        tambah={{ href: "/admin/lokasi/baru", label: "Tambah lokasi" }}
      />
      <Suspense fallback={<Memuat />}>
        <IsiHalaman searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function IsiHalaman({ searchParams }) {
  const { q = "", ekosistem = "" } = await searchParams;
  const [data, perEkosistem] = await Promise.all([
    query(
      `select ${KOLOM_LOKASI}, w.nama_wilayah as "namaWilayah", w.provinsi,
         (select count(*) from zona z where z.id_lokasi = l.id_lokasi) "jumlahZona"
       from lokasi_budidaya l left join wilayah w on w.id_wilayah = l.id_wilayah
       where l.nama_lokasi ilike $1 and ($2 = '' or l.jenis_budidaya::text = $2)
       order by l.created_at desc`,
      [pola(q), LABEL_EKOSISTEM[ekosistem] ? ekosistem : ""]
    ),
    query(`select jenis_budidaya as ekosistem, count(*) n from lokasi_budidaya group by jenis_budidaya`),
  ]);
  const jumlah = (e) => perEkosistem.find((x) => x.ekosistem === e)?.n ?? 0;
  const total = perEkosistem.reduce((a, x) => a + x.n, 0);

  return (
    <>
      <Statistik
        data={[
          { label: "Total lokasi", nilai: total, ikon: MapPin },
          { label: "Terumbu karang", nilai: jumlah("KARANG"), ikon: Shell, warna: "ungu" },
          { label: "Budidaya ikan", nilai: jumlah("IKAN"), ikon: Fish, warna: "biru" },
          { label: "Mangrove", nilai: jumlah("MANGROVE"), ikon: TreePalm, warna: "hijau" },
        ]}
      />
      <Kartu judul="Daftar lokasi budidaya">
        <Pencarian action="/admin/lokasi" q={q} placeholder="Cari nama lokasi">
          <div className="w-44">
            <select name="ekosistem" defaultValue={ekosistem} className="min-h-[38px] w-full rounded-[10px] border border-garis bg-white px-3 text-xs">
              <option value="">Semua ekosistem</option>
              {Object.entries(LABEL_EKOSISTEM).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </Pencarian>
        <Tabel kolom={["Lokasi", "Ekosistem", "Wilayah", "Koordinat", "Zona", "Aksi"]}>
          {data.map((l) => (
            <tr key={l.id}>
              <td>
                <div className="flex items-center gap-3">
                  <Thumbnail src={l.fotoUrl} alt={`Foto ${l.nama}`} />
                  <span className="font-semibold">{l.nama}</span>
                </div>
              </td>
              <td>
                <Lencana warna="biru">{LABEL_EKOSISTEM[l.ekosistem]}</Lencana>
              </td>
              <td>{l.namaWilayah ? `${l.namaWilayah}, ${l.provinsi}` : "-"}</td>
              <td className="whitespace-nowrap text-redup">
                {l.latitude.toFixed(4)}, {l.longitude.toFixed(4)}
              </td>
              <td>{l.jumlahZona}</td>
              <td className="whitespace-nowrap font-semibold text-laut">
                <Link href={`/admin/lokasi/${l.id}`} className="hover:underline">
                  Edit & zona
                </Link>
                {" · "}
                <TombolHapus
                  aksi={hapusLokasi.bind(null, l.id)}
                  konfirmasi={`Hapus lokasi "${l.nama}" beserta semua zonanya?`}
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
