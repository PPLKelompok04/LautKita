"use client";

import { useActionState } from "react";
import { Input, PesanError } from "@/components/admin/Field";
import { TombolSimpan } from "@/components/admin/Tombol";
import { mintaReset } from "./actions";

export default function FormLupa() {
  const [state, aksi] = useActionState(mintaReset, {});
  return (
    <form action={aksi} className="flex flex-col gap-3">
      <PesanError pesan={state.pesan} />
      <Input label="Email" name="email" type="email" autoComplete="email" defaultValue={state.nilai?.email} required autoFocus />
      <TombolSimpan>Kirim kode</TombolSimpan>
    </form>
  );
}
