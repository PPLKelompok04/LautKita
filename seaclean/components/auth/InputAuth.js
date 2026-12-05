"use client";

import { useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useFormStatus } from "react-dom";

export function InputAuth({ label, ikon: Ikon, sandi, kanan, id, ...props }) {
  const [lihat, setLihat] = useState(false);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <label htmlFor={id} className="text-[13px] font-semibold text-[#0a2a3a]">
          {label}
        </label>
        {kanan}
      </div>
      <div className="group relative">
        <Ikon
          className="pointer-events-none absolute left-3.5 top-1/2 size-[18px] -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-[#13678a]"
          aria-hidden
        />
        <input
          id={id}
          {...props}
          type={sandi && lihat ? "text" : props.type}
          className={`h-12 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-11 text-sm text-[#0a2a3a] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#13678a] focus:bg-white focus:ring-4 focus:ring-[#13678a]/10 ${sandi ? "pr-12" : "pr-4"}`}
        />
        {sandi && (
          <button
            type="button"
            onClick={() => setLihat(!lihat)}
            aria-label={lihat ? "Sembunyikan sandi" : "Tampilkan sandi"}
            className="absolute right-2 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            {lihat ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
          </button>
        )}
      </div>
    </div>
  );
}

// Di dalam <form action={...}> status loading otomatis; untuk onSubmit manual kirim `pending`.
export function TombolAuth({ children, pending, ikon: Ikon }) {
  const status = useFormStatus();
  const loading = pending ?? status.pending;
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#004e6b] text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(0,78,107,0.6)] transition hover:bg-[#13678a] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#13678a]/25 disabled:cursor-wait disabled:opacity-70"
    >
      {loading ? <LoaderCircle className="size-[18px] animate-spin" aria-hidden /> : Ikon && <Ikon className="size-[18px]" aria-hidden />}
      {loading ? "Memproses..." : children}
    </button>
  );
}