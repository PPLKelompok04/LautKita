"use client";

import { useAksiForm } from "@/lib/useAksiForm";
import { Input, PesanError, PesanSukses, Select } from "@/components/admin/Field";
import { TombolSimpan } from "@/components/admin/Tombol";
import InputFile from "@/components/InputFile";
import { simpanProfil } from "./actions";

export default function FormProfil({ user, wilayah }) {
  const [state, aksi] = useAksiForm(simpanProfil);
  const v = state.nilai ?? user;

  return (
    <form key={state.n ?? 0} action={aksi} className="flex flex-col gap-3">
      <PesanError pesan={state.pesan} />
      <PesanSukses pesan={state.ok} />
      <InputFile name="fotoUrl" label="Foto profil" folder="user" defaultValue={v.fotoUrl} />
      <Input label="Nama lengkap" name="nama" defaultValue={v.nama} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Nomor telepon" name="noTelepon" defaultValue={v.noTelepon ?? ""} placeholder="08xxxxxxxxxx" />
        <Select label="Wilayah" name="wilayahId" defaultValue={v.wilayahId ?? ""} opsi={wilayah} kosong="(tidak dipilih)" />
      </div>
      <div className="flex">
        <TombolSimpan>Simpan profil</TombolSimpan>
      </div>
    </form>
  );
}
