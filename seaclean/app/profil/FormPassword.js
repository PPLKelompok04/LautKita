"use client";

import { useActionState } from "react";
import { Input, PesanError, PesanSukses } from "@/components/admin/Field";
import { TombolSimpan } from "@/components/admin/Tombol";
import { gantiPassword } from "./actions";

export default function FormPassword() {
  const [state, aksi] = useActionState(gantiPassword, {});

  return (
    <form action={aksi} className="flex flex-col gap-3">
      <PesanError pesan={state.pesan} />
      <PesanSukses pesan={state.ok} />
      <Input label="Password lama" name="passwordLama" type="password" autoComplete="current-password" required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Password baru" name="passwordBaru" type="password" autoComplete="new-password" minLength={8} required />
        <Input label="Ulangi password baru" name="konfirmasiPassword" type="password" autoComplete="new-password" required />
      </div>
      <div className="flex">
        <TombolSimpan>Ganti password</TombolSimpan>
      </div>
    </form>
  );
}
