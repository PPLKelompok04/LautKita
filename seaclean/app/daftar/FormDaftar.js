"use client";

import Link from "next/link";
import { Input, PesanError, Select } from "@/components/admin/Field";
import { TombolSimpan } from "@/components/admin/Tombol";
import { useAksiForm } from "@/lib/useAksiForm";
import { daftarAkun } from "./actions";

// `wilayah` = opsi { id: "Nama, Provinsi" }
export default function FormDaftar({ wilayah }) {
  const [state, aksi] = useAksiForm(daftarAkun);
  const v = state.nilai ?? {};

  return (
    <form key={state.n ?? 0} action={aksi} className="flex flex-col gap-3">
      <PesanError pesan={state.pesan} />
      <Input label="Nama lengkap" name="nama" defaultValue={v.nama} autoComplete="name" required />
      <Input label="Email" name="email" type="email" defaultValue={v.email} autoComplete="email" placeholder="nama@gmail.com" required />
      <Select label="Wilayah (opsional)" name="wilayahId" defaultValue={v.wilayahId ?? ""} opsi={wilayah} kosong="(pilih nanti)" />
      <Input label="Password" name="password" type="password" autoComplete="new-password" minLength={8} keterangan="Minimal 8 karakter" required />
      <Input label="Ulangi password" name="konfirmasiPassword" type="password" autoComplete="new-password" required />
      <p className="text-xs text-redup">
        Akun baru terdaftar sebagai <b>Relawan</b>. Kami akan mengirim kode verifikasi 6 angka ke email kamu.
      </p>
      <TombolSimpan>Daftar</TombolSimpan>
      <p className="text-center text-sm text-redup">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-laut hover:underline">
          Masuk
        </Link>
      </p>
    </form>
  );
}
