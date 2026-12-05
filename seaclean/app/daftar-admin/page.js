import LayoutAuth from "@/components/auth/LayoutAuth";
import TabAuth from "@/components/auth/TabAuth";
import FormDaftarAdmin from "./FormDaftarAdmin";

export const metadata = { title: "Daftar Admin - LautKita" };

export default function DaftarAdminPage() {
  return (
    <LayoutAuth>
      <TabAuth aktif="daftar" />

      <header className="mb-7 flex flex-col gap-1.5">
        <h1 className="text-[28px] font-bold leading-9 tracking-tight text-[#0a2a3a]">Buat akun admin</h1>
        <p className="text-sm leading-relaxed text-slate-500">
          Pendaftaran admin memerlukan kode undangan dari pengelola sistem. Kode verifikasi akan dikirim ke emailmu.
        </p>
      </header>

      <FormDaftarAdmin />
    </LayoutAuth>
  );
}