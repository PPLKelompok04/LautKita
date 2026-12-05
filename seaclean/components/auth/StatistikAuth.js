import { Suspense } from "react";
import { connection } from "next/server";
import { Globe, HeartHandshake, ShieldCheck } from "lucide-react";
import { prisma } from "@/lib/prisma";

const ITEM = [
  { ikon: Globe, label: "Wilayah terdata" },
  { ikon: HeartHandshake, label: "Relawan aktif" },
  { ikon: ShieldCheck, label: "Laporan selesai ditangani" },
];

async function Angka() {
  await connection();
  const angka = await Promise.all([
    prisma.wilayah.count(),
    prisma.user.count({ where: { aktif: true, role: { kode: "RELAWAN" } } }),
    prisma.laporanPencemaran.count({ where: { status: "SELESAI" } }),
  ]);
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