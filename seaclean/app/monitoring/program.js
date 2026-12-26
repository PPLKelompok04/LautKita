import { query } from "@/lib/db";

// program yang boleh dicatat user ini, untuk pilihan di form
export async function opsiProgram(user) {
  const staf = ["ADMIN", "PETUGAS"].includes(user.role);
  const daftar = await query(
    `select p.id_program as id, p.nama_program as nama from program p
     where case when $1 then p.status in ('DIBUKA', 'BERJALAN')
       else exists (select 1 from peserta_program pp where pp.id_program = p.id_program and pp.id_user = $2 and pp.status = 'DISETUJUI') end
     order by p.nama_program`,
    [staf, user.id]
  );
  return Object.fromEntries(daftar.map((p) => [p.id, p.nama]));
}
