"use client";

import { useActionState, useTransition } from "react";
import { Input, PesanError } from "@/components/admin/Field";
import { TombolSimpan } from "@/components/admin/Tombol";
import FormKode from "@/components/auth/FormKode";
import { batalGantiEmail, kirimUlangKodeEmail, konfirmasiEmail, mintaGantiEmail } from "./actions";

// Ganti email dua langkah: isi email baru -> masukkan kode yang dikirim ke email baru
export default function FormEmail({ email, emailBaru }) {
  return emailBaru ? <KonfirmasiEmail emailBaru={emailBaru} /> : <MintaGanti email={email} />;
}

function MintaGanti({ email }) {
  const [state, aksi] = useActionState(mintaGantiEmail, {});
  return (
    <form action={aksi} className="flex flex-col gap-3">
      <p className="text-[13px] text-redup">
        Email sekarang: <b className="text-teks">{email}</b>
      </p>
      <PesanError pesan={state.pesan} />
      <Input label="Email baru" name="email" type="email" autoComplete="email" defaultValue={state.nilai?.email} required />
      <div className="flex">
        <TombolSimpan>Kirim kode verifikasi</TombolSimpan>
      </div>
    </form>
  );
}

function KonfirmasiEmail({ emailBaru }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[13px] text-redup">
        Kode 6 angka sudah dikirim ke <b className="text-teks">{emailBaru}</b>. Email baru dipakai setelah kodenya benar.
      </p>
      <FormKode aksi={konfirmasiEmail} kirimUlang={kirimUlangKodeEmail} tombol="Ganti email" />
      <button
        type="button"
        onClick={() => startTransition(() => batalGantiEmail())}
        disabled={pending}
        className="text-xs font-semibold text-redup hover:underline"
      >
        Batal ganti email
      </button>
    </div>
  );
}
