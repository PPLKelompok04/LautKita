import { Suspense } from "react";
import { connection } from "next/server";
import { Memuat } from "@/components/admin/Halaman";
import HalamanAkun from "@/components/anggota/HalamanAkun";
import { daftarWilayah, opsiWilayah } from "@/lib/wilayah";
import FormDaftar from "./FormDaftar";

export const metadata = { title: "Daftar Akun - LautKita" };

export default function DaftarPage() {
  return (
    <HalamanAkun judul="Daftar sebagai relawan" keterangan="Ikut aksi pelestarian laut, lapor pencemaran, dan berbagi di timeline komunitas.">
      <Suspense fallback={<Memuat />}>
        <IsiForm />
      </Suspense>
    </HalamanAkun>
  );
}

async function IsiForm() {
  await connection();
  return <FormDaftar wilayah={opsiWilayah(await daftarWilayah())} />;
}
