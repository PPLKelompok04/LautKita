import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Memuat } from "@/components/admin/Halaman";
import HalamanAkun from "@/components/anggota/HalamanAkun";
import FormReset from "./FormReset";

export const metadata = { title: "Buat Password Baru - LautKita" };

export default function ResetPasswordPage({ searchParams }) {
  return (
    <HalamanAkun judul="Buat password baru">
      <Suspense fallback={<Memuat />}>
        <Isi searchParams={searchParams} />
      </Suspense>
    </HalamanAkun>
  );
}

async function Isi({ searchParams }) {
  const { email = "" } = await searchParams;
  if (!email) redirect("/lupa-password");
  return (
    <>
      <p className="text-[13px] text-redup">
        Kalau <b className="text-teks">{email}</b> terdaftar, kode 6 angka sudah kami kirim ke email itu. Kode berlaku 10 menit.
      </p>
      <FormReset email={email} />
    </>
  );
}
