"use client";

import Link from "next/link";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { Activity, CalendarDays, FileWarning, House, Sprout } from "lucide-react";

const MENU = [
  { href: "/timeline", label: "Timeline", ikon: House },
  { href: "/lapor", label: "Lapor pencemaran", ikon: FileWarning },
  { href: "/kegiatan", label: "Kegiatan", ikon: CalendarDays },
  { href: "/program", label: "Program budidaya", ikon: Sprout },
  { href: "/monitoring", label: "Monitoring", ikon: Activity },
];

export default function MenuAnggota() {
  return (
    <Suspense fallback={<Daftar />}>
      <DaftarAktif />
    </Suspense>
  );
}

function DaftarAktif() {
  return <Daftar aktif={usePathname()} />;
}

// menu bawah ala aplikasi HP: ikon saja, nama menu muncul saat kursor diarahkan
function Daftar({ aktif = "" }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-garis bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-xl justify-around px-2">
        {MENU.map(({ href, label, ikon: Ikon }) => {
          const dipilih = aktif.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-label={label}
              title={label}
              aria-current={dipilih ? "page" : undefined}
              className={`flex flex-1 justify-center py-3 ${dipilih ? "text-laut" : "text-redup hover:text-teks"}`}
            >
              <Ikon size={24} strokeWidth={dipilih ? 2.5 : 1.75} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
