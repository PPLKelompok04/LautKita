// akun admin awal + relawan dummy + dummy postingan moderasi
//   npm run db:seed

import bcrypt from "bcryptjs";
import { sambung, simpanTag } from "./koneksi.mjs";

const RELAWAN = [
  { key: "jeonghan", nama: "Yoon Jeonghan", email: "jeonghan.lautkita@gmail.com" },
  { key: "mingyu", nama: "Kim Mingyu", email: "mingyu.lautkita@gmail.com" },
  { key: "naravit", nama: "Naravit", email: "naravit.lautkita@gmail.com" },
  { key: "jisoo", nama: "Hong Jisoo", email: "jisoo.lautkita@gmail.com" },
  { key: "phuwintang", nama: "Phuwintang", email: "phuwintang.lautkita@gmail.com" },
];

const jamLalu = (n) => new Date(Date.now() - n * 60 * 60 * 1000);

const POSTINGAN = [
  {
    penulis: "jeonghan",
    isi: "INVESTASI BUDIDAYA LOBSTER! Modal 500rb balik 5 juta dalam 3 hari, dijamin tanpa rugi. Transfer ke rek 1234567890 a.n. Budi, kirim bukti ke WA 08123456789. Slot terbatas!!",
    status: "TAMPIL",
    tags: ["penipuan", "investasi"],
    createdAt: jamLalu(5),
  },
  {
    penulis: "mingyu",
    isi: "Nelayan pendatang dari luar pulau itu kotor dan biang masalah, usir saja dari kampung kita. Jangan kasih mereka izin melaut di sini!",
    status: "TAMPIL",
    tags: ["sara", "nelayan"],
    createdAt: jamLalu(20),
  },
  {
    penulis: "naravit",
    isi: "Klik link ini untuk klaim bantuan bibit gratis dari pemerintah, isi data KTP dan PIN ATM kamu: bit.ly/bantuan-bibit-gratis (berlaku sampai hari ini saja)",
    status: "DISEMBUNYIKAN",
    tags: ["phishing", "bantuan"],
    createdAt: jamLalu(50),
    peringatan: "Postingan Anda disembunyikan karena terindikasi penipuan (phishing). Mohon tidak membagikan tautan yang meminta data pribadi.",
  },
  {
    penulis: "jisoo",
    isi: "Pak Haji Ahmad itu penipu dan maling, ayo kita ramai-ramai datangi rumahnya malam ini dan beri pelajaran!",
    status: "TAMPIL",
    tags: ["provokasi", "ujarankebencian"],
    createdAt: jamLalu(30),
  },
  {
    penulis: "phuwintang",
    isi: "Jual potas ikan, sekali tebar hasil tangkapan melimpah. Murah, COD sekitar pesisir. Chat aja, no ribet izin-izin.",
    status: "TAMPIL",
    tags: ["ilegal", "potas"],
    createdAt: jamLalu(80),
  },
  {
    penulis: "jisoo",
    isi: "HATI-HATI! Air laut di zona B sudah beracun semua, ikan yang dipanen bikin orang mati. Jangan beli hasil panen dari petani sini!",
    status: "DISEMBUNYIKAN",
    tags: ["hoaks", "zonab"],
    createdAt: jamLalu(120),
    peringatan: "Postingan Anda disembunyikan karena berisi informasi yang belum terverifikasi (hoaks) dan merugikan pembudidaya.",
  },
  {
    penulis: "mingyu",
    isi: "Follow IG @promo_laut_murah dapat voucher 100rb, wajib share ke 20 grup biar cair! Cek bio.",
    status: "TAMPIL",
    tags: ["spam"],
    createdAt: jamLalu(200),
    peringatan: "Postingan Anda mengandung spam. Mohon tidak membagikan konten promosi yang tidak relevan.",
  },
];

// buat role kalau belum ada, kembalikan id-nya
async function pastikanRole(db, kode, nama, deskripsi) {
  await db.query(
    `insert into roles (kode_role, nama_role, deskripsi) values ($1, $2, $3) on conflict (kode_role) do nothing`,
    [kode, nama, deskripsi]
  );
  const { rows } = await db.query(`select id_role from roles where kode_role = $1`, [kode]);
  return rows[0].id_role;
}

// buat user kalau email belum ada, kembalikan id-nya
async function pastikanUser(db, { nama, email, passwordHash, roleId }) {
  await db.query(
    `insert into users (nama_lengkap, email, password_hash, id_role, updated_at)
     values ($1, $2, $3, $4, now()) on conflict (email) do nothing`,
    [nama, email, passwordHash, roleId]
  );
  const { rows } = await db.query(`select id_user from users where email = $1`, [email]);
  return rows[0].id_user;
}

async function seedPostingan(db, adminId, relawan) {
  // bersihkan dummy lama yang ditulis admin (seed versi sebelumnya)
  await db.query(`delete from postingan where id_penulis = $1`, [adminId]);

  const { rows } = await db.query(`select count(*)::int n from postingan where id_penulis = any($1)`, [
    Object.values(relawan),
  ]);
  if (rows[0].n > 0) {
    console.log(`Postingan relawan sudah ada (${rows[0].n}), dummy dilewati.`);
    return;
  }

  for (const p of POSTINGAN) {
    const {
      rows: [baru],
    } = await db.query(
      `insert into postingan (id_penulis, isi, status_publikasi, created_at, updated_at)
       values ($1, $2, $3, $4, $4) returning id_postingan`,
      [relawan[p.penulis], p.isi, p.status, p.createdAt]
    );
    await simpanTag(db, baru.id_postingan, p.tags);
    if (p.peringatan) {
      await db.query(`insert into peringatan_postingan (id_postingan, id_admin, pesan) values ($1, $2, $3)`, [
        baru.id_postingan,
        adminId,
        p.peringatan,
      ]);
    }
  }
  console.log(`${POSTINGAN.length} dummy postingan berhasil ditambahkan.`);
}

function petunjukDb() {
  console.error("\nDatabase belum bisa diakses.");
  console.error("1. Salin .env.example ke .env jika belum ada.");
  console.error("2. Isi DATABASE_URL dan DIRECT_URL dengan connection string Supabase yang benar.");
  console.error("3. DATABASE_URL biasanya transaction pooler (port 6543), DIRECT_URL session pooler (port 5432).");
}

async function main() {
  const db = await sambung();
  try {
    const email = (process.env.ADMIN_EMAIL || "admin.lautkita@gmail.com").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "admin12345";

    const adminRole = await pastikanRole(db, "ADMIN", "Admin", "Pengelola utama sistem");
    const adminId = await pastikanUser(db, {
      nama: "Admin LautKita",
      email,
      passwordHash: await bcrypt.hash(password, 10),
      roleId: adminRole,
    });
    console.log(`Admin siap: ${email}`);

    const relawanRole = await pastikanRole(db, "RELAWAN", "Relawan", "Anggota komunitas / relawan");
    const passwordHash = await bcrypt.hash("relawan12345", 10);
    const relawan = {};
    for (const r of RELAWAN) {
      relawan[r.key] = await pastikanUser(db, { nama: r.nama, email: r.email, passwordHash, roleId: relawanRole });
    }
    console.log(`${RELAWAN.length} relawan dummy siap.`);

    await seedPostingan(db, adminId, relawan);
  } finally {
    await db.end();
  }
}

main().catch((e) => {
  const pesan = String(e?.message || e);
  if (/ECONNREFUSED|ENOTFOUND|DATABASE_URL belum diisi|password authentication/.test(pesan)) petunjukDb();
  console.error(`\nDetail: ${pesan}`);
  process.exit(1);
});
