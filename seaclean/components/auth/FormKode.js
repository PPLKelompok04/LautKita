"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { PesanError, PesanSukses, kelasInput } from "@/components/admin/Field";
import { TombolSimpan } from "@/components/admin/Tombol";
import { OTP_JEDA_KIRIM_DETIK } from "@/lib/validasi/daftar";

// Isian kode OTP 6 angka + tombol kirim ulang. Dipakai di daftar akun, lupa password, dan ganti email.
// `aksi` = Server Action pengecek kode, `kirimUlang` = fungsi tanpa argumen yang meminta kode baru.
// `children` = isian tambahan (input tersembunyi, password baru, dll).
export default function FormKode({ aksi, kirimUlang, tombol = "Verifikasi", children }) {
  const [state, kirim] = useActionState(aksi, {});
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

  function mintaUlang() {
    setInfo("");
    setGalat("");
    startTransition(async () => {
      const hasil = await kirimUlang();
      if (hasil?.pesan) return setGalat(hasil.pesan);
      setInfo("Kode baru sudah dikirim. Cek kotak masuk atau folder spam.");
      setJeda(OTP_JEDA_KIRIM_DETIK);
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <form action={kirim} className="flex flex-col gap-3">
        <PesanError pesan={state.pesan || galat} />
        <PesanSukses pesan={info} />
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
        {children}
        <TombolSimpan>{tombol}</TombolSimpan>
      </form>
      <button
        type="button"
        onClick={mintaUlang}
        disabled={jeda > 0 || pending}
        className="text-sm font-semibold text-laut hover:underline disabled:cursor-default disabled:text-redup disabled:no-underline"
      >
        {pending ? "Mengirim..." : jeda > 0 ? `Kirim ulang kode (${jeda} detik)` : "Kirim ulang kode"}
      </button>
    </div>
  );
}
