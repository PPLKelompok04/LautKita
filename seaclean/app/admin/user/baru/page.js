import { Suspense } from "react";
import { connection } from "next/server";
import { query } from "@/lib/db";
import { KOLOM_ROLE } from "@/lib/kolom";
import { daftarWilayah, opsiWilayah } from "@/lib/wilayah";
import { Judul, Kartu, Memuat } from "@/components/admin/Halaman";
import FormUser from "../FormUser";

export const metadata = { title: "Tambah User - LautKita" };

export default function TambahUserPage() {
  return (
    <div className="max-w-2xl">
      <Judul judul="Tambah User" />
      <Kartu>
        <Suspense fallback={<Memuat />}>
          <IsiForm />
        </Suspense>
      </Kartu>
    </div>
  );
}

async function IsiForm() {
  await connection();
  const [roles, wilayah] = await Promise.all([query(`select ${KOLOM_ROLE} from roles r order by r.id_role`), daftarWilayah()]);
  return <FormUser roles={roles} wilayah={opsiWilayah(wilayah)} />;
}
