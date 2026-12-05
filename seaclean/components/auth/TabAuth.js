import Link from "next/link";

export default function TabAuth({ aktif }) {
  const kelas = (nama) =>
    `flex-1 rounded-lg py-2 text-center text-[13px] font-semibold transition ${
      aktif === nama ? "bg-white text-[#004e6b] shadow-sm" : "text-slate-500 hover:text-slate-700"
    }`;
  return (
    <nav className="mb-8 flex rounded-xl bg-slate-100 p-1" aria-label="Masuk atau daftar admin">
      <Link href="/login" className={kelas("masuk")} aria-current={aktif === "masuk" ? "page" : undefined}>
        Masuk
      </Link>
      <Link href="/daftar-admin" className={kelas("daftar")} aria-current={aktif === "daftar" ? "page" : undefined}>
        Daftar Admin
      </Link>
    </nav>
  );
}