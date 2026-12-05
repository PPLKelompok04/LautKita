"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const sumbu = { fontSize: 12, fill: "#627783" };
const kotakTooltip = { borderRadius: 12, border: "1px solid #dce6eb", fontSize: 12, boxShadow: "none" };

// data = [{ bulan: "Jul", jumlah: 4 }, ...]
export function GrafikBulanan({ data }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#dce6eb" />
          <XAxis dataKey="bulan" tickLine={false} axisLine={false} tick={sumbu} />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={sumbu} />
          <Tooltip cursor={{ fill: "#eaf4f8" }} contentStyle={kotakTooltip} formatter={(v) => [v, "Laporan"]} />
          <Bar dataKey="jumlah" fill="#146c94" radius={[6, 6, 0, 0]} maxBarSize={44} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// data = [{ nama: "Selesai", jumlah: 3, warna: "#10b981" }, ...]
export function GrafikStatus({ data, total }) {
  const ada = data.filter((d) => d.jumlah > 0);
  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-44 w-full">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart>
            <Pie
              data={ada.length ? ada : [{ nama: "Kosong", jumlah: 1, warna: "#dce6eb" }]}
              dataKey="jumlah"
              nameKey="nama"
              innerRadius="68%"
              outerRadius="100%"
              paddingAngle={ada.length > 1 ? 3 : 0}
              stroke="none"
            >
              {(ada.length ? ada : [{ warna: "#dce6eb" }]).map((d, i) => (
                <Cell key={i} fill={d.warna} />
              ))}
            </Pie>
            {ada.length > 0 && <Tooltip contentStyle={kotakTooltip} />}
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold text-teks">{total.toLocaleString("id-ID")}</span>
          <span className="text-[11px] text-redup">laporan</span>
        </div>
      </div>
      <ul className="flex flex-col gap-1.5">
        {data.map((d) => (
          <li key={d.nama} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 text-teks">
              <span className="size-2.5 rounded-full" style={{ background: d.warna }} />
              {d.nama}
            </span>
            <span className="font-semibold text-teks">{d.jumlah}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}