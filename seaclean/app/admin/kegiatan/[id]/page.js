import { Suspense } from "react";
import { notFound } from "next/navigation";
import { satu } from "@/lib/db";
import { KOLOM_KEGIATAN } from "@/lib/kolom";
import { daftarWilayah, opsiWilayah } from "@/lib/wilayah";
import { daftarLokasiBudidaya } from "@/lib/lokasi";
import { Judul, Kartu, Memuat } from "@/components/admin/Halaman";
import FormKegiatan from "../FormKegiatan";

export const metadata = { title: "Edit Kegiatan - LautKita" };

export default function EditKegiatanPage({ params }) {
  return (
    <div className="max-w-2xl">
      <Judul judul="Edit Kegiatan Komunitas" />
      <Kartu>
        <Suspense fallback={<Memuat />}>
          <IsiForm params={params} />
        </Suspense>
      </Kartu>
    </div>
  );
}

async function IsiForm({ params }) {
  const id = Number((await params).id);
  const [wilayah, lokasiBudidaya, kegiatan] = await Promise.all([
    daftarWilayah(),
    daftarLokasiBudidaya(),
    Number.isInteger(id) ? satu(`select ${KOLOM_KEGIATAN} from kegiatan k where k.id_kegiatan = $1`, [id]) : null,
  ]);
  if (!kegiatan) notFound();
  return <FormKegiatan kegiatan={kegiatan} wilayah={opsiWilayah(wilayah)} lokasiBudidaya={lokasiBudidaya} />;
}
