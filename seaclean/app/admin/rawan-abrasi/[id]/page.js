import { Suspense } from "react";
import { notFound } from "next/navigation";
import { satu } from "@/lib/db";
import { KOLOM_RAWAN_ABRASI } from "@/lib/kolom";
import { daftarWilayah, opsiWilayah } from "@/lib/wilayah";
import { daftarLokasiBudidaya } from "@/lib/lokasi";
import { Judul, Kartu, Memuat } from "@/components/admin/Halaman";
import FormRawanAbrasi from "../FormRawanAbrasi";

export const metadata = { title: "Edit Lokasi Rawan Abrasi - LautKita" };

export default function EditRawanAbrasiPage({ params }) {
  return (
    <div className="max-w-2xl">
      <Judul judul="Edit Lokasi Rawan Abrasi" />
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
  const [wilayah, lokasiBudidaya, lokasi] = await Promise.all([
    daftarWilayah(),
    daftarLokasiBudidaya(),
    Number.isInteger(id) ? satu(`select ${KOLOM_RAWAN_ABRASI} from rawan_abrasi ra where ra.id_abrasi = $1`, [id]) : null,
  ]);
  if (!lokasi) notFound();
  return <FormRawanAbrasi lokasi={lokasi} wilayah={opsiWilayah(wilayah)} lokasiBudidaya={lokasiBudidaya} />;
}
