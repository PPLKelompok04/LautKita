"use client";

import { useEffect } from "react";
import Link from "next/link";
import { CloudOff } from "lucide-react";
import { kelasTombolKedua, kelasTombolUtama } from "@/components/admin/kelas";

// Tampil kalau ada error saat memuat halaman (biasanya koneksi database putus sesaat)
export default function HalamanError({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center justify-center bg-latar p-6">
      <div className="flex max-w-md flex-col items-center gap-4 rounded-2xl border border-garis bg-white p-8 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <CloudOff size={28} />
        </span>
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-bold text-teks">Halaman gagal dimuat</h1>
          <p className="text-sm text-redup">
            Terjadi gangguan saat mengambil data. Coba lagi beberapa saat, biasanya langsung normal kembali.
          </p>
          {error?.digest && <p className="text-[11px] text-redup">Kode error: {error.digest}</p>}
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => retry()} className={kelasTombolUtama}>
            Coba lagi
          </button>
          <Link href="/" className={kelasTombolKedua}>
            Ke beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
