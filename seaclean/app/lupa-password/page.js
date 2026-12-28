import Link from "next/link";
import HalamanAkun from "@/components/anggota/HalamanAkun";
import FormLupa from "./FormLupa";

export const metadata = { title: "Lupa Password - LautKita" };

export default function LupaPasswordPage() {
  return (
    <HalamanAkun judul="Lupa password" keterangan="Masukkan email akunmu. Kami kirim kode untuk membuat password baru.">
      <FormLupa />
      <p className="text-center text-xs text-redup">
        Ingat password?{" "}
        <Link href="/login" className="font-semibold text-laut hover:underline">
          Kembali masuk
        </Link>
      </p>
    </HalamanAkun>
  );
}
