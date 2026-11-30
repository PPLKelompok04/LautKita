"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { PesanError } from "@/components/admin/Field";

const kelasInput =
  "w-full rounded-xl bg-[#e9f5ff] py-[13px] pl-11 text-[13px] text-[#001e2c] outline-none placeholder:text-[#9ca3af] focus:ring-2 focus:ring-[#5bb8fe]";
const kelasLabel = "text-xs font-semibold leading-4 text-[#001e2c]";

export default function FormLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/";
  const [pesan, setPesan] = useState("");
  // email yang belum diverifikasi, untuk link ke halaman masukkan kode
  const [belumVerifikasi, setBelumVerifikasi] = useState("");
  const [pending, setPending] = useState(false);
  const [lihatSandi, setLihatSandi] = useState(false);

  async function kirim(e) {
    e.preventDefault();
    setPending(true);
    setPesan("");
    setBelumVerifikasi("");
    const form = new FormData(e.currentTarget);
    const hasil = await signIn("credentials", {
      email: form.get("email"),
      password: form.get("password"),
      redirect: false,
    });
    setPending(false);
    // "EMAIL_BELUM_TERVERIFIKASI" = EMAIL_BELUM_TERVERIFIKASI di lib/auth.js
    if (hasil?.error === "EMAIL_BELUM_TERVERIFIKASI") return setBelumVerifikasi(String(form.get("email")).trim().toLowerCase());
    if (hasil?.error) return setPesan("Email atau password salah, atau akun tidak aktif");
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-5">
      {params.get("terverifikasi") && !pesan && !belumVerifikasi && (
        <p className="rounded-[10px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Email berhasil diverifikasi. Silakan masuk dengan akun barumu.
        </p>
      )}
      {belumVerifikasi && (
        <p className="rounded-[10px] border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Email ini belum diverifikasi.{" "}
          <Link href={`/daftar/verifikasi?email=${encodeURIComponent(belumVerifikasi)}`} className="font-semibold underline">
            Masukkan kode verifikasi
          </Link>
        </p>
      )}
      <PesanError pesan={pesan} />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className={kelasLabel}>
          Email
        </label>
        <div className="relative">
          <Image src="/login/ikon-email.svg" alt="" width={16.667} height={13.333} className="absolute left-[15.67px] top-[14.83px]" />
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="admin.pusat@seaclean.id"
            className={`${kelasInput} pr-4`}
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className={kelasLabel}>
            Kata Sandi Administrasi
          </label>
          <span title="Segera hadir" className="cursor-not-allowed text-[11px] font-medium text-[#006398]">
            Lupa Kata Sandi?
          </span>
        </div>
        <div className="relative">
          <Image src="/login/ikon-gembok.svg" alt="" width={13.333} height={17.5} className="absolute left-[17.33px] top-[12.33px]" />
          <input
            id="password"
            name="password"
            type={lihatSandi ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder="••••••••••••"
            className={`${kelasInput} pr-11`}
          />
          <button
            type="button"
            onClick={() => setLihatSandi(!lihatSandi)}
            aria-label={lihatSandi ? "Sembunyikan sandi" : "Tampilkan sandi"}
            className="absolute right-3.5 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md hover:bg-[#d0ecff]"
          >
            <Image src="/login/ikon-mata.svg" alt="" width={18.333} height={12.5} />
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between pt-1">
        <label className="flex items-center gap-2.5 text-[13px] text-[#001e2c]">
          <input type="checkbox" name="ingat" defaultChecked className="size-4 accent-[#004e6b]" />
          Ingat sesi ini (12 Jam Masa Aktif)
        </label>
        <span className="rounded bg-[#dcf1ff] px-2 py-0.5 text-[11px] font-medium text-[#bfc7ce]">JWT Encrypted</span>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#004e6b] px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:brightness-110 disabled:opacity-60"
      >
        <Image src="/login/ikon-masuk.svg" alt="" width={15} height={15} />
        {pending ? "Memproses..." : "Masuk ke Sistem Administrasi"}
      </button>

      <p className="text-center text-[13px] text-[#40484d]">
        Belum punya akun?{" "}
        <Link href="/daftar" className="font-semibold text-[#006398] hover:underline">
          Daftar sebagai relawan
        </Link>
      </p>
    </form>
  );
}
