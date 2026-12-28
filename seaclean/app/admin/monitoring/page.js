import { Suspense } from "react";
import { connection } from "next/server";
import { Activity, HeartPulse, Sprout } from "lucide-react";
import { query } from "@/lib/db";
import { KOLOM_MONITORING } from "@/lib/kolom";
import { JumlahData, Judul, Kartu, Lencana, Memuat, Statistik, Tabel, Thumbnail } from "@/components/admin/Halaman";
import { FormFilter } from "@/components/admin/Pencarian";
import { LABEL_JENIS_MONITORING, LABEL_STATUS_MONITORING, WARNA_STATUS_MONITORING, tingkatHidup } from "@/lib/validasi/monitoring";

export const metadata = { title: "Monitoring Budidaya - LautKita" };

const tanggal = (d) => new Date(d).toLocaleDateString("id-ID", { dateStyle: "medium", timeZone: "UTC" });

export default function MonitoringAdminPage({ searchParams }) {
  return (
    <>
      <Judul judul="Monitoring budidaya" keterangan="Rekap catatan penanaman dan tingkat hidup tiap program." />
      <Suspense fallback={<Memuat />}>
        <IsiHalaman searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function IsiHalaman({ searchParams }) {
  const { program = "", status = "" } = await searchParams;
  await connection();
  const saring = [Number(program) || null, LABEL_STATUS_MONITORING[status] ? status : null];

  const [data, rekap, daftarProgram] = await Promise.all([
    query(
      `select ${KOLOM_MONITORING}, p.nama_program as "namaProgram", u.nama_lengkap as "namaPencatat"
       from monitoring_budidaya mb
       join program p on p.id_program = mb.id_program
       join users u on u.id_user = mb.id_pencatat
       where ($1::int is null or mb.id_program = $1) and ($2::text is null or mb.status::text = $2)
       order by mb.tanggal_catat desc, mb.id_monitoring desc
       limit 200`,
      saring
    ),
    // data yang ditolak tidak dihitung
    query(
      `select id_program as "programId", count(*) as jumlah, sum(jumlah_ditanam) as ditanam, sum(jumlah_hidup) as hidup
       from monitoring_budidaya where status <> 'DITOLAK'
       group by id_program order by id_program`
    ),
    query(`select id_program as id, nama_program as nama from program order by nama_program`),
  ]);

  const total = rekap.reduce((a, r) => ({ tanam: a.tanam + r.ditanam, hidup: a.hidup + r.hidup }), { tanam: 0, hidup: 0 });
  const namaProgram = Object.fromEntries(daftarProgram.map((p) => [p.id, p.nama]));
  const kelasSelect = "min-h-[38px] rounded-[10px] border border-garis bg-white px-3 text-xs";

  return (
    <>
      <Statistik
        data={[
          { label: "Catatan monitoring", nilai: rekap.reduce((a, r) => a + r.jumlah, 0), ikon: Activity },
          { label: "Total ditanam", nilai: total.tanam, ikon: Sprout, warna: "hijau" },
          { label: "Tingkat hidup rata-rata (%)", nilai: tingkatHidup(total.tanam, total.hidup), ikon: HeartPulse, warna: "ungu" },
        ]}
      />
      <Kartu judul="Rekap per program">
        <Tabel kolom={["Program", "Catatan", "Ditanam", "Hidup", "Tingkat hidup"]} tengah={[1, 2, 3, 4]} kosong="Belum ada catatan">
          {rekap.map((r) => (
            <tr key={r.programId}>
              <td className="font-semibold">{namaProgram[r.programId]}</td>
              <td className="text-center">{r.jumlah}</td>
              <td className="text-center">{r.ditanam}</td>
              <td className="text-center">{r.hidup}</td>
              <td className="text-center font-semibold">{tingkatHidup(r.ditanam, r.hidup)}%</td>
            </tr>
          ))}
        </Tabel>
      </Kartu>
      <Kartu judul="Semua catatan">
        <FormFilter action="/admin/monitoring">
          <select name="program" defaultValue={program} className={kelasSelect}>
            <option value="">Semua program</option>
            {daftarProgram.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama}
              </option>
            ))}
          </select>
          <select name="status" defaultValue={status} className={kelasSelect}>
            <option value="">Semua status</option>
            {Object.entries(LABEL_STATUS_MONITORING).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <button className="rounded-[10px] border border-garis bg-white px-4 text-xs font-semibold text-laut hover:bg-latar">Terapkan</button>
        </FormFilter>
        <Tabel kolom={["Tanggal", "Program", "Pencatat", "Jenis", "Hidup", "Status"]}>
          {data.map((m) => (
            <tr key={m.id}>
              <td>{tanggal(m.tanggal)}</td>
              <td>
                <div className="flex items-center gap-3">
                  <Thumbnail src={m.fotoUrl} alt="Foto kondisi" />
                  <span className="font-semibold">{m.namaProgram}</span>
                </div>
              </td>
              <td>{m.namaPencatat}</td>
              <td>{LABEL_JENIS_MONITORING[m.jenis]}</td>
              <td>
                {m.jumlahHidup}/{m.jumlahDitanam} ({tingkatHidup(m.jumlahDitanam, m.jumlahHidup)}%)
              </td>
              <td>
                <Lencana warna={WARNA_STATUS_MONITORING[m.status]}>{LABEL_STATUS_MONITORING[m.status]}</Lencana>
              </td>
            </tr>
          ))}
        </Tabel>
        <JumlahData n={data.length} />
      </Kartu>
    </>
  );
}
