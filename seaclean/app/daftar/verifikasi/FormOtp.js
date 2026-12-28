"use client";

import Link from "next/link";
import FormKode from "@/components/auth/FormKode";
import { kirimUlangKode, verifikasiKode } from "../actions";

export default function FormOtp({ email }) {
  return (
    <div className="flex flex-col gap-3">
      <FormKode aksi={verifikasiKode} kirimUlang={() => kirimUlangKode(email)}>
        <input type="hidden" name="email" value={email} />
      </FormKode>
      <p className="text-center text-xs text-redup">
        Salah email?{" "}
        <Link href="/daftar" className="font-semibold text-laut hover:underline">
          Daftar ulang
        </Link>
      </p>
    </div>
  );
}
