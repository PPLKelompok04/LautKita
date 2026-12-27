"use client";

import { useRef } from "react";
import Form from "next/form";
import { Search } from "lucide-react";

// Form filter (GET) yang langsung diterapkan: dropdown saat diganti,
// kolom cari setelah berhenti mengetik sebentar. Tombol/Enter tetap bisa dipakai.
export function FormFilter({ action, className = "flex flex-wrap gap-2", children }) {
  const jeda = useRef();
  return (
    <Form
      action={action}
      replace
      scroll={false}
      className={className}
      onChange={(e) => {
        const form = e.currentTarget;
        clearTimeout(jeda.current);
        if (e.target.tagName === "SELECT") form.requestSubmit();
        else jeda.current = setTimeout(() => form.requestSubmit(), 400);
      }}
      onSubmit={() => clearTimeout(jeda.current)}
    >
      {children}
    </Form>
  );
}

export function Pencarian({ action, q, placeholder = "Cari...", children }) {
  return (
    <FormFilter action={action}>
      <label className="flex min-w-60 flex-1 items-center gap-2 rounded-[10px] bg-latar px-3 py-2">
        <Search size={18} className="text-redup" />
        <input name="q" defaultValue={q} placeholder={placeholder} className="w-full bg-transparent text-xs text-teks outline-none placeholder:text-redup" />
      </label>
      {children}
      <button className="rounded-[10px] border border-garis bg-white px-4 text-xs font-semibold text-laut hover:bg-latar">Cari</button>
    </FormFilter>
  );
}
