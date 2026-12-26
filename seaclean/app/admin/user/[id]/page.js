import { Suspense } from "react";
import { notFound } from "next/navigation";
import { query, satu } from "@/lib/db";
import { KOLOM_ROLE, KOLOM_USER } from "@/lib/kolom";
import { daftarWilayah, opsiWilayah } from "@/lib/wilayah";
import { Judul, Kartu, Memuat } from "@/components/admin/Halaman";
import FormUser from "../FormUser";

export const metadata = { title: "Edit User - LautKita" };

export default function EditUserPage({ params }) {
  return (
    <div className="max-w-2xl">
      <Judul judul="Edit User" />
      <Kartu>
        <Suspense fallback={<Memuat />}>
          <IsiForm params={params} />
        </Suspense>
      </Kartu>
    </div>
  );
}

async function IsiForm({ params }) {
  const id = Number((await params).id);
  const [roles, wilayah, user] = await Promise.all([
    query(`select ${KOLOM_ROLE} from roles r order by r.id_role`),
    daftarWilayah(),
    Number.isInteger(id)
      ? satu(`select ${KOLOM_USER} from users u where u.id_user = $1`, [id])
      : null,
  ]);
  if (!user) notFound();
  return <FormUser user={user} roles={roles} wilayah={opsiWilayah(wilayah)} />;
}
