import Image from "next/image";
import Link from "next/link";

// Kerangka halaman daftar akun & verifikasi email (dibuka tanpa login)
export default function HalamanAkun({ judul, keterangan, children }) {
  return (
    <main className="flex flex-1 items-center justify-center bg-latar p-4 py-10">
      <div className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-garis bg-white p-6 sm:p-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-10 items-center justify-center rounded-xl bg-laut">
            <Image src="/lautkita-logo.svg" alt="" width={26} height={26} />
          </span>
          <span className="text-lg font-extrabold text-laut">LAUTKITA</span>
        </Link>
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold text-teks">{judul}</h1>
          {keterangan && <p className="text-[13px] text-redup">{keterangan}</p>}
        </div>
        {children}
      </div>
    </main>
  );
}
