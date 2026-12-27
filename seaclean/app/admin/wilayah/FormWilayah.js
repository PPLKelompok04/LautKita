"use client";

import { useActionState } from "react";
import { Input, PesanError } from "@/components/admin/Field";
import { AksiForm } from "@/components/admin/Tombol";
import PetaPilihLokasi from "@/components/PetaPilihLokasi";
import { simpanWilayah } from "./actions";

export default function FormWilayah({ wilayah }) {
  const [state, aksi] = useActionState(simpanWilayah.bind(null, wilayah?.id ?? null), {});
  const v = state.nilai ?? wilayah ?? {};

  return (
    <form action={aksi} className="flex flex-col gap-3">
      <PesanError pesan={state.pesan} />
      <Input label="Nama wilayah (kecamatan/desa/pulau)" name="nama" defaultValue={v.nama} required />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Kabupaten/Kota" name="kabupatenKota" defaultValue={v.kabupatenKota} required />
        <Input label="Provinsi" name="provinsi" defaultValue={v.provinsi} required />
      </div>
      <PetaPilihLokasi defaultLat={v.latitude} defaultLng={v.longitude} />
      <AksiForm batal="/admin/wilayah" />
    </form>
  );
}
