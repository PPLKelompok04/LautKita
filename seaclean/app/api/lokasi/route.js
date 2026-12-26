import { pola, query, transaksi } from "@/lib/db";
import { KOLOM_LOKASI, KOLOM_ZONA, ZONA_JSON } from "@/lib/kolom";
import { requireAkses } from "@/lib/auth";
import { LABEL_EKOSISTEM, lokasiDenganZonaSchema } from "@/lib/validasi/lokasi";

// GET dipakai juga oleh peta (PBI-20), jadi bisa diakses tanpa login.
export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const ekosistem = searchParams.get("ekosistem");

  const data = await query(
    `select ${KOLOM_LOKASI}, ${ZONA_JSON} from lokasi_budidaya l
     where l.nama_lokasi ilike $1 and ($2 = '' or l.jenis_budidaya::text = $2)
     order by l.created_at desc`,
    [pola(q), LABEL_EKOSISTEM[ekosistem] ? ekosistem : ""]
  );

  return Response.json(data);
}

export async function POST(req) {
  try {
    await requireAkses("/admin/lokasi");
  } catch (e) {
    return Response.json({ message: e.message }, { status: 403 });
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ message: "Data yang dikirim tidak valid" }, { status: 400 });
  }

  const hasil = lokasiDenganZonaSchema.safeParse(body);
  if (!hasil.success) {
    return Response.json(
      { message: hasil.error.issues[0].message },
      { status: 400 }
    );
  }

  const { zona, ...dataLokasi } = hasil.data;

  const d = dataLokasi;
  const lokasi = await transaksi(async (t) => {
    const l = await t.satu(
      `insert into lokasi_budidaya as l (nama_lokasi, jenis_budidaya, id_wilayah, deskripsi, latitude, longitude, foto_url, updated_at)
       values ($1, $2, $3, $4, $5, $6, $7, now()) returning ${KOLOM_LOKASI}`,
      [d.nama, d.ekosistem, d.wilayahId, d.deskripsi, d.latitude, d.longitude, d.fotoUrl]
    );
    l.zona = [];
    for (const z of zona) {
      l.zona.push(
        await t.satu(
          `insert into zona as z (id_lokasi, nama_zona, luas_m2, keterangan) values ($1, $2, $3, $4) returning ${KOLOM_ZONA}`,
          [l.id, z.nama, z.luasM2, z.keterangan]
        )
      );
    }
    return l;
  });

  return Response.json(lokasi, { status: 201 });
}
