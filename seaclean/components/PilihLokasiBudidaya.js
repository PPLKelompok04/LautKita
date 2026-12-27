"use client";

import { useState } from "react";
import { Field, kelasInput } from "@/components/admin/Field";

// Pilih titik dari data lokasi budidaya (PBI-02). Koordinatnya dikirim lewat input tersembunyi
// latitude/longitude, jadi action & validasi form tidak perlu diubah.
export default function PilihLokasiBudidaya({ lokasi, defaultLat, defaultLng, label = "Lokasi" }) {
  const adaAwal = defaultLat != null && defaultLat !== "" && defaultLng != null && defaultLng !== "";
  const cocok = adaAwal && lokasi.find((l) => l.latitude === Number(defaultLat) && l.longitude === Number(defaultLng));
  // data lama yang titiknya tidak ada di daftar tetap bisa disimpan apa adanya
  const opsiLama = adaAwal && !cocok ? { id: "lama", nama: "Titik sebelumnya", latitude: Number(defaultLat), longitude: Number(defaultLng) } : null;
  const semua = opsiLama ? [opsiLama, ...lokasi] : lokasi;
  const [pilih, setPilih] = useState(cocok ? String(cocok.id) : opsiLama ? "lama" : "");
  const titik = semua.find((l) => String(l.id) === pilih);

  return (
    <Field label={label} wajib keterangan={titik ? `Koordinat: ${titik.latitude}, ${titik.longitude}` : undefined}>
      <select value={pilih} onChange={(e) => setPilih(e.target.value)} required className={kelasInput}>
        <option value="">Pilih lokasi</option>
        {semua.map((l) => (
          <option key={l.id} value={l.id}>
            {l.nama}
            {l.wilayah ? ` (${l.wilayah})` : ""}
          </option>
        ))}
      </select>
      <input type="hidden" name="latitude" value={titik?.latitude ?? ""} />
      <input type="hidden" name="longitude" value={titik?.longitude ?? ""} />
    </Field>
  );
}
