import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ClipboardCheck,
  FileWarning,
  Sprout,
  UserCheck,
  Users,
  Wrench,
} from "lucide-react";
import { query, satu } from "@/lib/db";
import { DARI_LAPORAN, KOLOM_LAPORAN } from "@/lib/kolom";
import { getSession } from "@/lib/auth";
import { bolehAkses } from "@/lib/akses";
import { Kartu, Lencana, Memuat, Tabel, kode } from "@/components/admin/Halaman";
import { LABEL_STATUS_LAPORAN, WARNA_STATUS_LAPORAN, namaPelapor } from "@/lib/validasi/laporan";
import { tampilTanggalJam } from "@/lib/validasi/umum";
import { GrafikBulanan, GrafikStatus } from "./GrafikDashboard";

export const metadata = { title: "Ringkasan - LautKita" };

// Semua hitungan bulan memakai WIB (UTC+7)
const WIB = 7 * 3600000;
function awalBulan(geser) {
  const n = new Date(Date.now() + WIB);
  return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth() + geser, 1) - WIB);
}
function kunciBulan(d) {
  const x = new Date(d.getTime() + WIB);
  return x.getUTCFullYear() * 12 + x.getUTCMonth();
}
function namaBulan(d) {
  return new Date(d.getTime() + WIB).toLocaleDateString("id-ID", { month: "short", timeZone: "UTC" });
}
function sapaan() {
  const jam = new Date(Date.now() + WIB).getUTCHours();
  if (jam < 11) return "Selamat pagi";
  if (jam < 15) return "Selamat siang";
  if (jam < 18) return "Selamat sore";
  return "Selamat malam";
}

const WARNA_GRAFIK_STATUS = {
  MENUNGGU: "#94a3b8",
  VALID: "#146c94",
  DITINDAKLANJUTI: "#f59e0b",
  SELESAI: "#10b981",
  DITOLAK: "#ef4444",
};

export default function AdminHome() {
  return (
    <Suspense fallback={<Memuat />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await connection();
  const session = await getSession();
  const { role, akses } = session?.user ?? {};
  const boleh = (href) => bolehAkses(role, akses, href);
  const depan = (session?.user?.name ?? "").split(" ")[0];

  const [laporan6Bulan, perStatus, angka, terbaru] = await Promise.all([
    query(`select created_at as "createdAt" from laporan_pencemaran where created_at >= $1`, [awalBulan(-5)]),
    query(`select status, count(*) as jumlah from laporan_pencemaran group by status`),
    satu(
      `select
         (select count(*) from laporan_pencemaran) as "totalLaporan",
         (select count(*) from users u join roles r on r.id_role = u.id_role where u.is_active and r.kode_role = 'RELAWAN') as relawan,
         (select count(*) from users u join roles r on r.id_role = u.id_role
           where u.is_active and r.kode_role = 'RELAWAN' and u.created_at >= $1) as "relawanBaru",
         (select count(*) from program where status in ('DIBUKA', 'BERJALAN')) as "programAktif",
         (select count(*) from kegiatan where status in ('DIBUKA', 'PENUH') and tanggal_mulai >= (now() at time zone 'utc')) as "kegiatanMendatang",
         (select count(*) from laporan_pencemaran where status = 'MENUNGGU') as "menungguLaporan",
         (select count(*) from peserta_program where status = 'MENUNGGU') as "menungguPeserta",
         (select count(*) from tindak_lanjut where status = 'DITUGASKAN') as "tindakBelum"`,
      [awalBulan(0)]
    ),
    query(`select ${KOLOM_LAPORAN} ${DARI_LAPORAN} order by lp.created_at desc limit 6`),
  ]);
  const { totalLaporan, relawan, relawanBaru, programAktif, kegiatanMendatang, menungguLaporan, menungguPeserta, tindakBelum } = angka;

  // laporan per bulan, 6 bulan terakhir (bulan tanpa laporan tetap tampil 0)
  const hitung = {};
  for (const l of laporan6Bulan) hitung[kunciBulan(l.createdAt)] = (hitung[kunciBulan(l.createdAt)] ?? 0) + 1;
  const perBulan = [-5, -4, -3, -2, -1, 0].map((g) => {
    const awal = awalBulan(g);
    return { bulan: namaBulan(awal), jumlah: hitung[kunciBulan(awal)] ?? 0 };
  });
  const bulanIni = perBulan[5].jumlah;
  const bulanLalu = perBulan[4].jumlah;

  const dataStatus = Object.keys(WARNA_GRAFIK_STATUS).map((s) => ({
    nama: LABEL_STATUS_LAPORAN[s],
    jumlah: perStatus.find((p) => p.status === s)?.jumlah ?? 0,
    warna: WARNA_GRAFIK_STATUS[s],
  }));

  const perluTindakan = [
    { href: "/admin/verifikasi-laporan", label: "Laporan menunggu verifikasi", n: menungguLaporan, ikon: ClipboardCheck },
    { href: "/admin/partisipasi-program", label: "Pendaftar program menunggu keputusan", n: menungguPeserta, ikon: UserCheck },
    { href: "/admin/tindak-lanjut", label: "Tindak lanjut belum selesai", n: tindakBelum, ikon: Wrench },
  ].filter((i) => boleh(i.href));
  const totalTindakan = perluTindakan.reduce((a, i) => a + i.n, 0);

  const tanggal = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

  return (
    <>
      {/* Banner sapaan */}
      <section className="relative overflow-hidden rounded-2xl bg-[linear-gradient(120deg,#146c94_0%,#355872_100%)] px-6 py-6 text-white md:px-8">
        <div className="absolute -right-10 -top-16 size-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-20 right-32 size-48 rounded-full bg-white/5" />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <p className="text-xs text-white/70">{tanggal}</p>
            <h1 className="text-2xl font-bold leading-snug">
              {sapaan()}
              {depan && `, ${depan}`}
            </h1>
            <p className="text-sm text-white/85">
              {totalTindakan > 0
                ? `Ada ${totalTindakan.toLocaleString("id-ID")} hal yang menunggu tindakanmu hari ini.`
                : "Tidak ada yang menunggu tindakan. Semua sudah ditangani."}
            </p>
          </div>
          {menungguLaporan > 0 && boleh("/admin/verifikasi-laporan") && (
            <Link
              href="/admin/verifikasi-laporan"
              className="inline-flex items-center gap-2 rounded-[10px] bg-white px-4 py-2.5 text-sm font-semibold text-laut hover:bg-laut-muda"
            >
              Verifikasi laporan
              <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </section>

      {/* Angka utama */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <Kpi label="Total laporan" nilai={totalLaporan} ikon={FileWarning} warna="biru" tren={{ sekarang: bulanIni, lalu: bulanLalu }} />
        <Kpi label="Relawan aktif" nilai={relawan} ikon={Users} warna="hijau" ket={`+${relawanBaru} bulan ini`} />
        <Kpi label="Program berjalan" nilai={programAktif} ikon={Sprout} warna="ungu" ket="Dibuka & berjalan" />
        <Kpi label="Kegiatan mendatang" nilai={kegiatanMendatang} ikon={CalendarDays} warna="kuning" ket="Belum lewat tanggal" />
      </div>

      {/* Grafik */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Kartu judul="Laporan masuk per bulan" kanan={<span className="text-[11px] text-redup">6 bulan terakhir</span>} className="xl:col-span-2">
          <GrafikBulanan data={perBulan} />
        </Kartu>
        <Kartu judul="Status laporan">
          <GrafikStatus data={dataStatus} total={totalLaporan} />
        </Kartu>
      </div>

      {/* Tabel & tindakan */}
      <div className="grid gap-4 xl:grid-cols-3">
        <Kartu
          judul="Laporan terbaru"
          className="xl:col-span-2"
          kanan={
            boleh("/admin/laporan") && (
              <Link href="/admin/laporan" className="text-xs font-semibold text-laut hover:underline">
                Lihat semua
              </Link>
            )
          }
        >
          <Tabel kolom={["Kode", "Laporan", "Pelapor", "Waktu", "Status"]} kosong="Belum ada laporan masuk">
            {terbaru.map((l) => (
              <tr key={l.id}>
                <td className="font-semibold text-laut">
                  {boleh("/admin/laporan") ? <Link href={`/admin/laporan/${l.id}`}>{kode("LP", l.id)}</Link> : kode("LP", l.id)}
                </td>
                <td>
                  <p className="font-semibold">{l.judul}</p>
                  <p className="text-redup">{l.kategori.nama}</p>
                </td>
                <td>{namaPelapor(l)}</td>
                <td className="whitespace-nowrap">{tampilTanggalJam(l.createdAt)}</td>
                <td>
                  <Lencana warna={WARNA_STATUS_LAPORAN[l.status]}>{LABEL_STATUS_LAPORAN[l.status]}</Lencana>
                </td>
              </tr>
            ))}
          </Tabel>
        </Kartu>

        <Kartu judul="Perlu tindakan">
          {perluTindakan.length === 0 ? (
            <p className="text-xs text-redup">Belum ada tugas untuk perananmu saat ini.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {perluTindakan.map(({ href, label, n, ikon: Ikon }) => (
                <li key={href}>
                  <Link href={href} className="group flex items-center gap-3 rounded-xl border border-garis p-3 hover:border-laut hover:bg-laut-muda/50">
                    <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${n > 0 ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"}`}>
                      <Ikon size={18} />
                    </span>
                    <span className="flex-1 text-xs font-semibold text-teks">{label}</span>
                    <span className={`min-w-7 rounded-full px-2 py-0.5 text-center text-xs font-bold ${n > 0 ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>{n}</span>
                    <ArrowRight size={14} className="text-redup group-hover:text-laut" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Kartu>
      </div>
    </>
  );
}

const WARNA_IKON = {
  biru: "bg-laut-muda text-laut",
  hijau: "bg-emerald-50 text-emerald-600",
  kuning: "bg-amber-50 text-amber-600",
  ungu: "bg-indigo-50 text-indigo-600",
};

// tren = { sekarang, lalu } -> chip naik/turun dibanding bulan lalu
function Kpi({ label, nilai, ikon: Ikon, warna, ket, tren }) {
  let chip = null;
  if (tren) {
    const selisih = tren.sekarang - tren.lalu;
    const persen = tren.lalu > 0 ? Math.round((selisih / tren.lalu) * 100) : null;
    const Panah = selisih >= 0 ? ArrowUpRight : ArrowDownRight;
    chip = (
      <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold ${selisih >= 0 ? "text-emerald-600" : "text-red-600"}`}>
        <Panah size={13} />
        {persen !== null ? `${Math.abs(persen)}% vs bulan lalu` : `${tren.sekarang} laporan bulan ini`}
      </span>
    );
  }
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-garis bg-white p-4">
      <div className="flex items-start justify-between">
        <span className={`flex size-9 items-center justify-center rounded-xl ${WARNA_IKON[warna]}`}>
          <Ikon size={18} />
        </span>
        {chip}
      </div>
      <div>
        <p className="text-3xl font-bold leading-none text-teks">{nilai.toLocaleString("id-ID")}</p>
        <p className="mt-1.5 text-xs text-redup">{label}</p>
        {ket && <p className="text-[11px] text-redup/80">{ket}</p>}
      </div>
    </div>
  );
}