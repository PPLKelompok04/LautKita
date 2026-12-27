import { Suspense } from "react";
import { connection } from "next/server";
import { Judul, Kartu, Memuat } from "@/components/admin/Halaman";
import { daftarWilayah, opsiWilayah } from "@/lib/wilayah";
import { daftarLokasiBudidaya } from "@/lib/lokasi";
import FormKegiatan from "../FormKegiatan";

export const metadata = { title: "Tambah Kegiatan - LautKita" };

export default function TambahKegiatanPage() {
  return (
    <div className="max-w-2xl">
      <Judul judul="Tambah Kegiatan Komunitas" />
      <Kartu>
        <Suspense fallback={<Memuat />}>
          <IsiForm />
        </Suspense>
      </Kartu>
    </div>
  );
}

async function IsiForm() {
  await connection();
  const [wilayah, lokasiBudidaya] = await Promise.all([daftarWilayah(), daftarLokasiBudidaya()]);
  return <FormKegiatan wilayah={opsiWilayah(wilayah)} lokasiBudidaya={lokasiBudidaya} />;
}
