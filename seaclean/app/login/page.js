import { Suspense } from "react";
import Link from "next/link";
import LayoutAuth from "@/components/auth/LayoutAuth";
import TabAuth from "@/components/auth/TabAuth";
import FormLogin from "./FormLogin";

export const metadata = { title: "Masuk - LautKita" };

export default function LoginPage() {
  return (
    <LayoutAuth>
      <TabAuth aktif="masuk" />

      <header className="mb-7 flex flex-col gap-1.5">
        <h1 className="text-[28px] font-bold leading-9 tracking-tight text-[#0a2a3a]">Selamat datang kembali</h1>
        <p className="text-sm leading-relaxed text-slate-500">
          Masuk untuk mengelola laporan, program, dan aksi pesisir.
        </p>
      </header>

      <Suspense>
        <FormLogin />
      </Suspense>

      <p className="mt-8 text-center text-[13px] text-slate-500">
        Bukan admin?{" "}
        <Link href="/daftar" className="font-semibold text-[#13678a] hover:underline">
          Daftar sebagai relawan
        </Link>
      </p>
    </LayoutAuth>
  );
}