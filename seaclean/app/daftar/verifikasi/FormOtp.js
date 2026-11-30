"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { PesanError } from "@/components/admin/Field";
import { TombolSimpan } from "@/components/admin/Tombol";
import { kelasInput } from "@/components/admin/Field";
import { OTP_JEDA_KIRIM_DETIK } from "@/lib/validasi/daftar";
import { kirimUlangKode, verifikasiKode } from "../actions";

export default function FormOtp({ email }) {
  const [state, aksi] = useActionState(verifikasiKode, {});
  const [jeda, setJeda] = useState(OTP_JEDA_KIRIM_DETIK);
  const [info, setInfo] = useState("");
  const [galat, setGalat] = useState("");
  const [pending, startTransition] = useTransition();

  // hitung mundur tombol kirim ulang
  useEffect(() => {
    if (jeda <= 0) return;
    const t = setTimeout(() => setJeda(jeda - 1), 1000);
    return () => clearTimeout(t);
  }, [jeda]);

  function kirimUlang() {
    setInfo("");
    setGalat("");
    startTransition(async () => {
      const hasil = await kirimUlangKode(email);
      if (hasil?.pesan) return setGalat(hasil.pesan);
      setInfo("Kode baru sudah dikirim. Cek kotak masuk atau folder spam.");
      setJeda(OTP_JEDA_KIRIM_DETIK);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <form action={aksi} className="flex flex-col gap-3">
        <PesanError pesan={state.pesan || galat} />
        {info && <p className="rounded-[10px] border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{info}</p>}
        <input type="hidden" name="email" value={email} />
        <label className="flex flex-col gap-[7px]">
          <span className="text-[13px] font-semibold text-teks">Kode verifikasi</span>
          <input
            name="kode"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            placeholder="6 angka"
            required
            autoFocus
            className={`${kelasInput} text-center text-2xl font-bold tracking-[0.5em]`}
          />
        </label>
        <TombolSimpan>Verifikasi</TombolSimpan>
      </form>
      <button
        type="button"
        onClick={kirimUlang}
        disabled={jeda > 0 || pending}
        className="text-sm font-semibold text-laut hover:underline disabled:cursor-default disabled:text-redup disabled:no-underline"
      >
        {pending ? "Mengirim..." : jeda > 0 ? `Kirim ulang kode (${jeda} detik)` : "Kirim ulang kode"}
      </button>
      <p className="text-center text-xs text-redup">
        Salah email?{" "}
        <Link href="/daftar" className="font-semibold text-laut hover:underline">
          Daftar ulang
        </Link>
      </p>
    </div>
  );
}
