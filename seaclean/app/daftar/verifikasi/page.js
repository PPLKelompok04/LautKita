import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Memuat } from "@/components/admin/Halaman";
import HalamanAkun from "@/components/anggota/HalamanAkun";
import FormOtp from "./FormOtp";

export const metadata = { title: "Verifikasi Email - LautKita" };

export default function VerifikasiPage({ searchParams }) {
  return (
    <HalamanAkun judul="Verifikasi email">
      <Suspense fallback={<Memuat />}>
        <Isi searchParams={searchParams} />
      </Suspense>
    </HalamanAkun>
  );
}

async function Isi({ searchParams }) {
  const { email = "" } = await searchParams;
  if (!email) redirect("/daftar");
  return (
    <>
      <p className="text-[13px] text-redup">
        Masukkan kode 6 angka yang kami kirim ke <b className="text-teks">{email}</b>. Kode berlaku 10 menit.
      </p>
      <FormOtp email={email} />
    </>
  );
}
