import { Suspense } from "react";
import { connection } from "next/server";
import { Globe, HeartHandshake, ShieldCheck } from "lucide-react";
import { satu } from "@/lib/db";

const ITEM = [
  { ikon: Globe, label: "Wilayah terdata" },
  { ikon: HeartHandshake, label: "Relawan aktif" },
  { ikon: ShieldCheck, label: "Laporan selesai ditangani" },
];

async function Angka() {
  await connection();
  // statistik cuma hiasan, kalau database gagal jangan sampai form login ikut hilang
  const r = await satu(`select
    (select count(*) from wilayah) wilayah,
    (select count(*) from users u join roles r on r.id_role = u.id_role where u.is_active and r.kode_role = 'RELAWAN') relawan,
    (select count(*) from laporan_pencemaran where status = 'SELESAI') selesai`).catch((e) => {
    console.error("Statistik login gagal dimuat:", e?.code || e?.message);
    return null;
  });
  if (!r) return <Strip angka={["–", "–", "–"]} />;
  const angka = [r.wilayah, r.relawan, r.selesai];
  return <Strip angka={angka.map((n) => n.toLocaleString("id-ID"))} />;
}

function Strip({ angka }) {
  return (
    <dl className="grid grid-cols-3 divide-x divide-white/15 border-t border-white/15 pt-6">
      {ITEM.map(({ ikon: Ikon, label }, i) => (
        <div key={label} className="flex flex-col gap-1 px-5 first:pl-0 last:pr-0">
          <dt className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-[#8bcff6]">
            <Ikon className="size-3.5" aria-hidden />
            {label}
          </dt>
          <dd className="text-4xl font-bold tracking-tight text-white tabular-nums">{angka[i]}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function StatistikAuth() {
  return (
    <Suspense fallback={<Strip angka={["–", "–", "–"]} />}>
      <Angka />
    </Suspense>
  );
}