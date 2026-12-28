"use client";

import { useActionState, useState } from "react";
import { Thumbnail } from "@/components/admin/Halaman";
import { Centang, Input, PesanError, Select, Textarea } from "@/components/admin/Field";
import { AksiForm } from "@/components/admin/Tombol";
import InputFile from "@/components/InputFile";
import PilihLokasiBudidaya from "@/components/PilihLokasiBudidaya";
import { simpanLaporan } from "./actions";

// `kategori`: [{ id, nama, ikonUrl, deskripsi }]
export default function FormLaporan({ laporan, kategori, lokasiBudidaya }) {
  // `n` naik tiap kali server membalas, form dipasang ulang biar pilihan <select> tidak hilang
  const [state, aksi] = useActionState(
    async (prev, formData) => ({ ...(await simpanLaporan(laporan?.id ?? null, prev, formData)), n: (prev.n ?? 0) + 1 }),
    {}
  );
  const v = state.nilai ?? laporan ?? {};

  return (
    <form key={state.n ?? 0} action={aksi} className="flex flex-col gap-3">
      <PesanError pesan={state.pesan} />
      <PilihKategori kategori={kategori} defaultValue={v.kategoriId ?? ""} />
      <Input label="Judul laporan" name="judul" defaultValue={v.judul} placeholder="mis. Tumpahan oli di dermaga" required />
      <Textarea label="Deskripsi" name="deskripsi" defaultValue={v.deskripsi} placeholder="Apa yang terlihat, sejak kapan, seberapa luas" required />
      <Input label="Patokan lokasi" name="alamat" defaultValue={v.alamat ?? ""} placeholder="mis. Dermaga timur Pantai Kenjeran" />
      <PilihLokasiBudidaya lokasi={lokasiBudidaya} defaultLat={v.latitude} defaultLng={v.longitude} />
      <InputFile name="fotoUrl" label="Foto bukti" folder="laporan" defaultValue={v.fotoUrl} />
      <Centang label="Kirim sebagai anonim (nama tidak ditampilkan)" name="anonim" defaultChecked={v.anonim === true || v.anonim === "on"} />
      <AksiForm batal="/lapor" simpan={laporan ? "Simpan perubahan" : "Kirim laporan"} />
    </form>
  );
}

// <select> biasa + kartu ikon & deskripsi kategori yang sedang dipilih
function PilihKategori({ kategori, defaultValue }) {
  const [dipilihId, setDipilihId] = useState(String(defaultValue));
  const dipilih = kategori.find((k) => String(k.id) === dipilihId);

  return (
    <div className="flex flex-col gap-2">
      <Select
        label="Kategori pencemaran"
        name="kategoriId"
        defaultValue={defaultValue}
        onChange={(e) => setDipilihId(e.target.value)}
        opsi={Object.fromEntries(kategori.map((k) => [k.id, k.nama]))}
        kosong="Pilih kategori"
        required
      />
      {dipilih && (dipilih.ikonUrl || dipilih.deskripsi) && (
        <div className="flex items-start gap-3 rounded-[10px] bg-latar p-3">
          <Thumbnail src={dipilih.ikonUrl} alt={`Contoh ${dipilih.nama}`} />
          <p className="text-xs text-redup">{dipilih.deskripsi || dipilih.nama}</p>
        </div>
      )}
    </div>
  );
}
