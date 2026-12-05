"use client";

import { KeyRound, Lock, Mail, ShieldPlus, User } from "lucide-react";
import { PesanError } from "@/components/admin/Field";
import { InputAuth, TombolAuth } from "@/components/auth/InputAuth";
import { useAksiForm } from "@/lib/useAksiForm";
import { daftarAdmin } from "../daftar/actions";

export default function FormDaftarAdmin() {
  const [state, aksi] = useAksiForm(daftarAdmin);
  const v = state.nilai ?? {};

  return (
    <form key={state.n ?? 0} action={aksi} className="flex flex-col gap-4">
      <PesanError pesan={state.pesan} />
      <InputAuth id="nama" name="nama" label="Nama lengkap" ikon={User} defaultValue={v.nama} autoComplete="name" required placeholder="Nama lengkap" />
      <InputAuth id="email" name="email" type="email" label="Email" ikon={Mail} defaultValue={v.email} autoComplete="email" required placeholder="nama@seaclean.id" />
      <InputAuth id="kodeUndangan" name="kodeUndangan" label="Kode undangan admin" ikon={KeyRound} autoComplete="off" required placeholder="Kode dari pengelola sistem" />
      <InputAuth id="password" name="password" type="password" label="Kata sandi" ikon={Lock} sandi minLength={8} autoComplete="new-password" required placeholder="Minimal 8 karakter" />
      <InputAuth id="konfirmasiPassword" name="konfirmasiPassword" type="password" label="Ulangi kata sandi" ikon={Lock} sandi autoComplete="new-password" required placeholder="Ulangi kata sandi" />
      <div className="pt-1">
        <TombolAuth ikon={ShieldPlus}>Daftar sebagai admin</TombolAuth>
      </div>
    </form>
  );
}