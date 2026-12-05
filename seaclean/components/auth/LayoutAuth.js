import Image from "next/image";
import Link from "next/link";
import { Waves } from "lucide-react";
import StatistikAuth from "./StatistikAuth";

export default function LayoutAuth({ children }) {
  return (
    <main className="grid min-h-screen flex-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <PanelLaut />

      <section className="relative flex flex-col bg-white">
        <Link href="/" className="flex items-center gap-2.5 bg-[#04293a] px-6 py-4 text-white lg:hidden">
          <Waves className="size-5 text-[#4cd7f6]" aria-hidden />
          <span className="text-base font-bold tracking-wide">LAUTKITA</span>
        </Link>

        <div className="flex flex-1 items-center justify-center px-6 py-10 sm:px-12">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>

        <p className="px-6 pb-6 text-center text-[11px] text-slate-400 sm:px-12">
          Aktivitas masuk dicatat untuk keamanan. Akses tanpa izin tidak diperbolehkan.
        </p>
      </section>
    </main>
  );
}

function PanelLaut() {
  return (
    <section className="relative hidden overflow-hidden bg-[#04293a] text-white lg:flex lg:flex-col lg:justify-between lg:p-14">
      <Image src="/login/foto-laut.jpg" alt="" fill priority sizes="55vw" className="object-cover" />
      <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(4,41,58,0.55)_0%,rgba(10,52,70,0.35)_35%,rgba(4,41,58,0.92)_100%)]" />
      <div className="absolute -left-32 top-1/3 size-[420px] rounded-full bg-[#4cd7f6]/10 blur-3xl" />

      <Link href="/" className="relative flex w-fit items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
          <Waves className="size-6 text-[#8be8ff]" aria-hidden />
        </span>
        <span className="flex flex-col">
          <span className="text-xl font-bold leading-6 tracking-wide">LAUTKITA</span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8bcff6]">Marine Action Registry</span>
        </span>
      </Link>

      <div className="relative flex max-w-[520px] flex-col gap-5">
        <span className="flex w-fit items-center gap-2 text-xs font-medium text-[#acedff]">
          <span className="h-px w-8 bg-[#4cd7f6]" />
          SDG 14 · Life Below Water
        </span>
        <h2 className="text-[44px] font-bold leading-[1.1] tracking-tight">
          Jaga laut,
          <br />
          mulai dari data yang benar.
        </h2>
        <p className="text-[15px] leading-relaxed text-[#d0ecff]">
          Pusat kendali untuk memverifikasi laporan pencemaran, mengelola program budidaya, dan memantau aksi
          konservasi relawan di seluruh Nusantara.
        </p>
      </div>

      <div className="relative">
        <StatistikAuth />
      </div>
    </section>
  );
}