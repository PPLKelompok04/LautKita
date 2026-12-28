import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { CircleCheck, ClipboardList, Wrench } from "lucide-react";
import { query, satu } from "@/lib/db";
import { DARI_LAPORAN, KOLOM_LAPORAN } from "@/lib/kolom";
import { getSession } from "@/lib/auth";
import { JumlahData, Judul, Kartu, Lencana, Memuat, Statistik, Tabel, Thumbnail, kode } from "@/components/admin/Halaman";
import { LABEL_STATUS_TINDAK_LANJUT } from "@/lib/validasi/tindakLanjut";
import { tampilTanggalJam } from "@/lib/validasi/umum";

export const metadata = { title: "Tindak Lanjut Laporan - LautKita" };

export default function TindakLanjutPage() {
  return (
    <>
      <Judul judul="Tindak lanjut laporan" keterangan="Tugaskan petugas ke laporan yang valid dan catat hasil penanganannya." />
      <Suspense fallback={<Memuat />}>
        <IsiHalaman />
      </Suspense>
    </>
  );
}

async function IsiHalaman() {
  await connection();
  const session = await getSession();
  const admin = session.user.role === "ADMIN";
  // petugas cuma lihat tugasnya sendiri
  const milik = [admin, session.user.id];
  const MILIK = `($1 or t.id_petugas = $2)`;

  const [perluDitugaskan, tugas, { berjalan, selesai }] = await Promise.all([
    admin
      ? query(
          `select ${KOLOM_LAPORAN} ${DARI_LAPORAN}
           where lp.status = 'VALID' and not exists (select 1 from tindak_lanjut t where t.id_laporan = lp.id_laporan)
           order by lp.updated_at`
        )
      : [],
    query(
      `select t.id_tindak_lanjut as id, t.status, t.created_at as "createdAt", t.id_laporan as "laporanId", lp.judul,
         u.nama_lengkap as "namaPetugas"
       from tindak_lanjut t
       join laporan_pencemaran lp on lp.id_laporan = t.id_laporan
       join users u on u.id_user = t.id_petugas
       where ${MILIK}
       order by t.status, t.created_at desc`,
      milik
    ),
    satu(
      `select count(*) filter (where t.status = 'DITUGASKAN') as berjalan, count(*) filter (where t.status = 'SELESAI') as selesai
       from tindak_lanjut t where ${MILIK}`,
      milik
    ),
  ]);

  return (
    <>
      <Statistik
        data={[
          ...(admin ? [{ label: "Perlu ditugaskan", nilai: perluDitugaskan.length, ikon: ClipboardList, warna: "kuning" }] : []),
          { label: admin ? "Sedang ditangani" : "Tugas aktif", nilai: berjalan, ikon: Wrench, warna: "ungu" },
          { label: "Selesai", nilai: selesai, ikon: CircleCheck, warna: "hijau" },
        ]}
      />
      {admin && (
        <Kartu judul="Laporan valid yang belum ditugaskan">
          <Tabel kolom={["Kode", "Laporan", "Diverifikasi", "Aksi"]} kosong="Semua laporan valid sudah ditugaskan">
            {perluDitugaskan.map((l) => (
              <tr key={l.id}>
                <td className="font-semibold text-laut">{kode("LP", l.id)}</td>
                <td>
                  <div className="flex items-center gap-3">
                    <Thumbnail src={l.fotoUrl} alt={`Foto bukti ${l.judul}`} />
                    <div>
                      <p className="font-semibold">{l.judul}</p>
                      <p className="text-redup">{l.kategori.nama}</p>
                    </div>
                  </div>
                </td>
                <td>{tampilTanggalJam(l.updatedAt)}</td>
                <td>
                  <Link href={`/admin/tindak-lanjut/${l.id}`} className="font-semibold text-laut hover:underline">
                    Tugaskan
                  </Link>
                </td>
              </tr>
            ))}
          </Tabel>
        </Kartu>
      )}
      <Kartu judul={admin ? "Semua tindak lanjut" : "Tugas saya"}>
        <Tabel kolom={["Laporan", "Petugas", "Ditugaskan", "Status", "Aksi"]} kosong="Belum ada tugas">
          {tugas.map((t) => (
            <tr key={t.id}>
              <td>
                <p className="font-semibold text-laut">{kode("LP", t.laporanId)}</p>
                <p>{t.judul}</p>
              </td>
              <td>{t.namaPetugas}</td>
              <td>{tampilTanggalJam(t.createdAt)}</td>
              <td>
                <Lencana warna={t.status === "SELESAI" ? "hijau" : "kuning"}>{LABEL_STATUS_TINDAK_LANJUT[t.status]}</Lencana>
              </td>
              <td>
                <Link href={`/admin/tindak-lanjut/${t.laporanId}`} className="font-semibold text-laut hover:underline">
                  {t.status === "SELESAI" ? "Lihat" : "Tangani"}
                </Link>
              </td>
            </tr>
          ))}
        </Tabel>
        <JumlahData n={tugas.length} />
      </Kartu>
    </>
  );
}
