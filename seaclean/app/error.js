"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CloudOff, LoaderCircle } from "lucide-react";
import { kelasTombolKedua, kelasTombolUtama } from "@/components/admin/kelas";

// Gangguan biasanya cuma sesaat (koneksi putus, atau tab lama setelah deploy baru),
// jadi halaman dimuat ulang otomatis dulu. Kartu error baru muncul kalau 2x masih gagal.
const KUNCI = "lautkita-muat-ulang";

function bolehMuatUlang() {
  const lalu = JSON.parse(sessionStorage.getItem(KUNCI) ?? "null");
  const n = lalu && Date.now() - lalu.t < 60_000 ? lalu.n : 0;
  if (n >= 2) return false;
  sessionStorage.setItem(KUNCI, JSON.stringify({ n: n + 1, t: Date.now() }));
  return true;
}

export default function HalamanError({ error }) {
  const [menyerah, setMenyerah] = useState(false);

  useEffect(() => {
    console.error(error);
    const tunggu = setTimeout(() => {
      if (bolehMuatUlang()) window.location.reload();
      else setMenyerah(true);
    }, 1500);
    return () => clearTimeout(tunggu);
  }, [error]);

  if (!menyerah) {
    return (
      <main className="flex flex-1 items-center justify-center gap-2 bg-latar p-6 text-sm text-redup">
        <LoaderCircle size={18} className="animate-spin" /> Memuat halaman…
      </main>
    );
  }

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
          <button type="button" onClick={() => window.location.reload()} className={kelasTombolUtama}>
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
