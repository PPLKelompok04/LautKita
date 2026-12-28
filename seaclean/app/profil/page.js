import { Suspense } from "react";
import { connection } from "next/server";
import { PesanSukses } from "@/components/admin/Field";
import { Kartu, Memuat } from "@/components/admin/Halaman";
import { HalamanAnggota } from "@/components/anggota/Halaman";
import { getSession } from "@/lib/auth";
import { satu } from "@/lib/db";
import { KOLOM_USER } from "@/lib/kolom";
import { daftarWilayah, opsiWilayah } from "@/lib/wilayah";
import FormProfil from "./FormProfil";
import FormEmail from "./FormEmail";
import FormPassword from "./FormPassword";

export const metadata = { title: "Profil Saya - LautKita" };

export default function ProfilPage({ searchParams }) {
  return (
    <HalamanAnggota judul="Profil saya" keterangan="Atur data diri, email, dan password akunmu.">
      <Suspense fallback={<Memuat />}>
        <Isi searchParams={searchParams} />
      </Suspense>
    </HalamanAnggota>
  );
}

async function Isi({ searchParams }) {
  await connection();
  const [{ email: emailDiganti }, session] = await Promise.all([searchParams, getSession()]);
  const [user, wilayah] = await Promise.all([
    satu(`select ${KOLOM_USER}, u.email_baru as "emailBaru" from users u where u.id_user = $1`, [session.user.id]),
    daftarWilayah(),
  ]);

  return (
    <>
      {emailDiganti && <PesanSukses pesan={`Email berhasil diganti ke ${user.email}. Pakai email ini saat login berikutnya.`} />}
      <Kartu judul="Data diri">
        <FormProfil user={user} wilayah={opsiWilayah(wilayah)} />
      </Kartu>
      <Kartu judul="Email">
        <FormEmail email={user.email} emailBaru={user.emailBaru} />
      </Kartu>
      <Kartu judul="Ganti password">
        <FormPassword />
      </Kartu>
    </>
  );
}
