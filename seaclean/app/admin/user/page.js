import Link from "next/link";
import { Suspense } from "react";
import { HardHat, UserCheck, UserX, Users } from "lucide-react";
import { pola, query, satu } from "@/lib/db";
import { KOLOM_ROLE, KOLOM_USER, ROLE_JSON } from "@/lib/kolom";
import { JumlahData, Judul, Kartu, Lencana, Memuat, Pencarian, Statistik, Tabel, Thumbnail } from "@/components/admin/Halaman";
import { Select } from "@/components/admin/Field";
import { TombolHapus } from "@/components/admin/Tombol";
import { hapusUser } from "./actions";

export const metadata = { title: "Manajemen Pengguna - LautKita" };

export default function UserPage({ searchParams }) {
  return (
    <>
      <Judul
        judul="Manajemen pengguna"
        keterangan="Kelola akun, peran, dan akses seluruh pengguna platform."
        tambah={{ href: "/admin/user/baru", label: "Tambah pengguna" }}
      />
      <Suspense fallback={<Memuat />}>
        <IsiHalaman searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function IsiHalaman({ searchParams }) {
  const { q = "", role = "" } = await searchParams;
  const [roles, data, jumlah] = await Promise.all([
    query(`select ${KOLOM_ROLE} from roles r order by r.id_role`),
    query(
      `select ${KOLOM_USER}, ${ROLE_JSON}, w.nama_wilayah as "namaWilayah"
       from users u
       join roles r on r.id_role = u.id_role
       left join wilayah w on w.id_wilayah = u.id_wilayah
       where (u.nama_lengkap ilike $1 or u.email ilike $1) and ($2 = '' or r.kode_role = $2)
       order by u.created_at desc`,
      [pola(q), role]
    ),
    satu(`select count(*) total,
        count(*) filter (where u.is_active and r.kode_role = 'RELAWAN') relawan,
        count(*) filter (where r.kode_role = 'PETUGAS') petugas,
        count(*) filter (where not u.is_active) nonaktif
      from users u join roles r on r.id_role = u.id_role`),
  ]);
  const { total, relawan: relawanAktif, petugas, nonaktif } = jumlah;

  return (
    <>
      <Statistik
        data={[
          { label: "Total pengguna", nilai: total, ikon: Users },
          { label: "Relawan aktif", nilai: relawanAktif, ikon: UserCheck, warna: "hijau" },
          { label: "Petugas lapangan", nilai: petugas, ikon: HardHat, warna: "ungu" },
          { label: "Akun nonaktif", nilai: nonaktif, ikon: UserX, warna: "kuning" },
        ]}
      />
      <Kartu judul="Daftar pengguna">
        <Pencarian action="/admin/user" q={q} placeholder="Cari nama atau email">
          <div className="w-44">
            <select name="role" defaultValue={role} className="min-h-[38px] w-full rounded-[10px] border border-garis bg-white px-3 text-xs">
              <option value="">Semua peran</option>
              {roles.map((r) => (
                <option key={r.id} value={r.kode}>
                  {r.nama}
                </option>
              ))}
            </select>
          </div>
        </Pencarian>
        <Tabel kolom={["Nama pengguna", "Peran", "Wilayah", "Status", "Bergabung", "Aksi"]}>
          {data.map((u) => (
            <tr key={u.id}>
              <td>
                <div className="flex items-center gap-3">
                  <Thumbnail src={u.fotoUrl} alt={`Foto ${u.nama}`} />
                  <div>
                    <p className="font-semibold">{u.nama}</p>
                    <p className="text-redup">{u.email}</p>
                  </div>
                </div>
              </td>
              <td>{u.role.nama}</td>
              <td>{u.namaWilayah ?? "-"}</td>
              <td>
                {u.aktif ? <Lencana warna="hijau">Aktif</Lencana> : <Lencana warna="kuning">Nonaktif</Lencana>}
                {!u.emailTerverifikasi && (
                  <div className="mt-1">
                    <Lencana warna="slate">Email belum diverifikasi</Lencana>
                  </div>
                )}
              </td>
              <td className="whitespace-nowrap text-redup">{u.createdAt.toLocaleDateString("id-ID", { dateStyle: "medium" })}</td>
              <td className="whitespace-nowrap font-semibold text-laut">
                <Link href={`/admin/user/${u.id}`} className="hover:underline">
                  Edit
                </Link>
                {" · "}
                <TombolHapus
                  aksi={hapusUser.bind(null, u.id)}
                  konfirmasi={`Hapus pengguna "${u.nama}"?`}
                  className="font-semibold text-laut hover:underline"
                />
              </td>
            </tr>
          ))}
        </Tabel>
        <JumlahData n={data.length} total={total} />
      </Kartu>
    </>
  );
}
