"use client";

import { Input } from "@/components/admin/Field";
import FormKode from "@/components/auth/FormKode";
import { kirimUlangReset, resetPassword } from "../actions";

export default function FormReset({ email }) {
  return (
    <FormKode aksi={resetPassword} kirimUlang={() => kirimUlangReset(email)} tombol="Simpan password baru">
      <input type="hidden" name="email" value={email} />
      <Input label="Password baru" name="passwordBaru" type="password" autoComplete="new-password" minLength={8} required />
      <Input label="Ulangi password baru" name="konfirmasiPassword" type="password" autoComplete="new-password" required />
    </FormKode>
  );
}
