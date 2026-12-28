import { Suspense } from "react";
import { connection } from "next/server";
import { CalendarRange, Eye, EyeOff, MessagesSquare } from "lucide-react";
import { pola, query, satu } from "@/lib/db";
import { JumlahData, Judul, Kartu, Lencana, Memuat, Pencarian, Statistik, Tabel, Thumbnail } from "@/components/admin/Halaman";
import { TombolHapus } from "@/components/admin/Tombol";
import { LABEL_KATEGORI_POSTINGAN, LABEL_STATUS_POSTINGAN } from "@/lib/validasi/postingan";
import { tampilTanggalJam } from "@/lib/validasi/umum";
import { hapusPostingan } from "@/app/timeline/actions";
import TombolStatus from "./TombolStatus";
import TombolPeringatan from "./TombolPeringatan";

export const metadata = { title: "Moderasi Postingan - LautKita" };

export default function PostinganPage({ searchParams }) {
  return (
    <>
      <Judul judul="Moderasi postingan" keterangan="Pantau dan moderasi postingan timeline komunitas." />
      <Suspense fallback={<Memuat />}>
        <IsiHalaman searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function IsiHalaman({ searchParams }) {
  const { q = "", status = "", tl = "" } = await searchParams;
  await connection();

  const [data, { total, tampil, disembunyikan, mingguIni }] = await Promise.all([
    query(
      `select p.id_postingan as id, p.isi, p.gambar_url as "gambarUrl", p.status_publikasi as status, p.kategori,
         p.created_at as "createdAt", u.nama_lengkap as "namaPenulis",
         array(select t.nama_tag from postingan_tag pt join tag t on t.id_tag = pt.id_tag
               where pt.id_postingan = p.id_postingan order by t.id_tag) as tag,
         coalesce((select json_agg(json_build_object('id', pp.id_peringatan, 'pesan', pp.pesan,
             'createdAt', pp.created_at at time zone 'utc') order by pp.created_at desc)
           from peringatan_postingan pp where pp.id_postingan = p.id_postingan), '[]') as peringatan
       from postingan p join users u on u.id_user = p.id_penulis
       where (p.isi ilike $1 or u.nama_lengkap ilike $1)
         and ($2::text is null or p.status_publikasi::text = $2)
         and ($3::text is null
           or ($3 = 'belum' and not exists (select 1 from peringatan_postingan pp where pp.id_postingan = p.id_postingan))
           or ($3 = 'sudah' and exists (select 1 from peringatan_postingan pp where pp.id_postingan = p.id_postingan)))
       order by p.created_at desc
       limit 100`,
      [pola(q), LABEL_STATUS_POSTINGAN[status] ? status : null, ["belum", "sudah"].includes(tl) ? tl : null]
    ),
    satu(
      `select count(*) as total,
         count(*) filter (where status_publikasi = 'TAMPIL') as tampil,
         count(*) filter (where status_publikasi = 'DISEMBUNYIKAN') as disembunyikan,
         count(*) filter (where created_at >= (now() at time zone 'utc') - interval '7 day') as "mingguIni"
       from postingan`
    ),
  ]);

  return (
    <>
      <Statistik
        data={[
          { label: "Total postingan", nilai: total, ikon: MessagesSquare },
          { label: "Tampil", nilai: tampil, ikon: Eye, warna: "hijau" },
          { label: "Disembunyikan", nilai: disembunyikan, ikon: EyeOff, warna: "merah" },
          { label: "7 hari terakhir", nilai: mingguIni, ikon: CalendarRange, warna: "ungu" },
        ]}
      />
      <Kartu judul="Daftar postingan">
        <Pencarian action="/admin/postingan" q={q} placeholder="Cari isi atau penulis">
          <div className="w-44">
            <select name="status" defaultValue={status} className="min-h-[38px] w-full rounded-[10px] border border-garis bg-white px-3 text-xs">
              <option value="">Semua tampilan</option>
              {Object.entries(LABEL_STATUS_POSTINGAN).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </div>
          <div className="w-52">
            <select name="tl" defaultValue={tl} className="min-h-[38px] w-full rounded-[10px] border border-garis bg-white px-3 text-xs">
              <option value="">Semua tindak lanjut</option>
              <option value="belum">Belum ditindaklanjuti</option>
              <option value="sudah">Sudah ditindaklanjuti</option>
            </select>
          </div>
        </Pencarian>
        <Tabel kolom={["Penulis", "Isi", "Topik", "Waktu", "Status", "Aksi"]}>
          {data.map((p) => {
            const sudahTindak = p.peringatan.length > 0;
            return (
              <tr key={p.id}>
                <td className="whitespace-nowrap font-semibold">{p.namaPenulis}</td>
                <td className="max-w-sm">
                  <div className="flex items-start gap-3">
                    {/* postingan teks biasa tidak perlu placeholder foto */}
                    {p.gambarUrl && <Thumbnail src={p.gambarUrl} alt="Foto postingan" />}
                    <div className="min-w-0">
                      <p className="line-clamp-2">{p.isi}</p>
                      <div className="mt-1">
                        <Lencana warna={p.status === "TAMPIL" ? "hijau" : "merah"}>{LABEL_STATUS_POSTINGAN[p.status]}</Lencana>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="text-laut">
                  <p className="font-semibold text-teks">{LABEL_KATEGORI_POSTINGAN[p.kategori]}</p>
                  {p.tag.map((t) => `#${t}`).join(" ")}
                </td>
                <td className="whitespace-nowrap text-redup">{tampilTanggalJam(p.createdAt)}</td>
                <td>
                  {sudahTindak ? (
                    <span className="whitespace-nowrap rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      Sudah ditindaklanjuti ({p.peringatan.length})
                    </span>
                  ) : (
                    <span className="whitespace-nowrap rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                      Belum ditindaklanjuti
                    </span>
                  )}
                </td>
                <td className="font-semibold text-laut">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <TombolPeringatan
                      id={p.id}
                      penulis={p.namaPenulis}
                      sudahDisembunyikan={p.status === "DISEMBUNYIKAN"}
                      riwayat={p.peringatan.map((r) => ({ id: r.id, pesan: r.pesan, waktu: tampilTanggalJam(r.createdAt) }))}
                    />
                    <span>·</span>
                    <TombolStatus id={p.id} status={p.status} />
                    <span>·</span>
                    <TombolHapus
                      aksi={hapusPostingan.bind(null, p.id)}
                      konfirmasi="Hapus postingan ini secara permanen?"
                      className="font-semibold text-laut hover:underline"
                    />
                  </div>
                </td>
              </tr>
            );
          })}
        </Tabel>
        <JumlahData n={data.length} total={total} />
      </Kartu>
    </>
  );
}