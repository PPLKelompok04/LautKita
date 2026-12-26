"use server";

import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { query, satu } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function bukaNotifikasi(id) {
  const user = await requireRole();
  const n = await satu(
    `update notifikasi set is_dibaca = true where id_notifikasi = $1 and id_user = $2 returning tautan`,
    [id, user.id]
  );
  if (!n) return;
  if (n.tautan) redirect(n.tautan);
  refresh();
}

export async function bacaSemua() {
  const user = await requireRole();
  await query(`update notifikasi set is_dibaca = true where id_user = $1 and not is_dibaca`, [user.id]);
  refresh();
}
