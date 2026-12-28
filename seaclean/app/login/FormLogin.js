"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { LogIn, Lock, Mail } from "lucide-react";
import { PesanError } from "@/components/admin/Field";
import { InputAuth, TombolAuth } from "@/components/auth/InputAuth";

export default function FormLogin() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") || "/";
  const [pesan, setPesan] = useState("");
  const [belumVerifikasi, setBelumVerifikasi] = useState("");
  const [pending, setPending] = useState(false);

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
    if (hasil?.error === "EMAIL_BELUM_TERVERIFIKASI") return setBelumVerifikasi(String(form.get("email")).trim().toLowerCase());
    if (hasil?.error) return setPesan("Email atau password salah, atau akun tidak aktif");
    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <form onSubmit={kirim} className="flex flex-col gap-5">
      {params.get("reset") && !pesan && (
        <p className="rounded-[10px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
          Password baru sudah disimpan. Silakan masuk dengan password baru.
        </p>
      )}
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

      <InputAuth id="email" name="email" type="email" label="Email" ikon={Mail} required autoComplete="email" placeholder="nama@gmail.com" />
      <InputAuth
        id="password"
        name="password"
        label="Kata sandi"
        ikon={Lock}
        sandi
        type="password"
        required
        autoComplete="current-password"
        placeholder="Masukkan kata sandi"
      />
      <Link href="/lupa-password" className="-mt-3 self-end text-xs font-semibold text-laut hover:underline">
        Lupa password?
      </Link>

      <div className="pt-1">
        <TombolAuth pending={pending} ikon={LogIn}>
          Masuk
        </TombolAuth>
      </div>
    </form>
  );
}