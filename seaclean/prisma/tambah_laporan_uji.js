/**
 * Menambah 2 laporan pencemaran berstatus MENUNGGU (untuk uji PBI-11).
 * HANYA menambah data. Tidak menghapus / mengubah data lain.
 *
 * Taruh di folder:  <project web>\prisma\tambah_laporan_uji.js
 * Jalankan dari folder root project web:
 *   node prisma/tambah_laporan_uji.js        -> simulasi (tidak mengubah DB)
 *   node prisma/tambah_laporan_uji.js --ya   -> benar-benar menambah data
 */
try { require("dotenv").config(); } catch (_) { /* dotenv tidak wajib */ }
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();
const EKSEKUSI = process.argv.includes("--ya");
const NAMA_PELAPOR = "rina pesisir"; // huruf kecil

const LAPORAN_UJI = [
  {
    judul: "[UJI] Tumpukan sampah plastik di muara Cikidang",
    deskripsi: "Laporan uji otomatis: tumpukan sampah plastik menutupi muara dan mengganggu aliran air.",
    latitude: -7.6966,
    longitude: 108.6502,
    alamat: "Muara Cikidang, Pangandaran",
  },
  {
    judul: "[UJI] Air tambak berbusa dan berbau",
    deskripsi: "Laporan uji otomatis: air tambak berbusa dan berbau menyengat sejak pagi.",
    latitude: -6.9255,
    longitude: 110.5102,
    alamat: "Saluran Tambak Sriwulan, Sayung",
  },
];

async function main() {
  // Cari pelapor tanpa bergantung pada nama kolom di model User
  const semuaUser = await prisma.user.findMany();
  const pelapor = semuaUser.find((u) =>
    JSON.stringify(u).toLowerCase().includes(NAMA_PELAPOR)
  );
  if (!pelapor) {
    console.error(`User "${NAMA_PELAPOR}" tidak ditemukan. Jumlah user: ${semuaUser.length}`);
    console.error("Contoh isi satu user (untuk cek nama kolom):", semuaUser[0]);
    process.exit(1);
  }

  const kategori = await prisma.kategoriPencemaran.findMany({ take: 2, orderBy: { id: "asc" } });
  if (kategori.length === 0) {
    console.error("Tabel kategori pencemaran kosong. Tidak bisa membuat laporan.");
    process.exit(1);
  }

  const menunggu = await prisma.laporanPencemaran.count({ where: { status: "MENUNGGU" } });
  console.log(`Laporan MENUNGGU saat ini : ${menunggu}`);
  console.log(`Pelapor yang dipakai      : id=${pelapor.id}`);
  console.log(`Kategori yang dipakai     : ${kategori.map((k) => k.id).join(", ")}`);
  console.log("Akan ditambahkan:");
  LAPORAN_UJI.forEach((l) => console.log("  -", l.judul));

  if (!EKSEKUSI) {
    console.log("\n[SIMULASI] Tidak ada data yang diubah. Tambahkan --ya untuk benar-benar menambah.");
    return;
  }

  for (let i = 0; i < LAPORAN_UJI.length; i++) {
    const dibuat = await prisma.laporanPencemaran.create({
      data: {
        ...LAPORAN_UJI[i],
        pelaporId: pelapor.id,
        kategoriId: kategori[i % kategori.length].id,
        // status default = MENUNGGU
      },
    });
    console.log(`Dibuat: id=${dibuat.id} (${dibuat.judul})`);
  }
  const sesudah = await prisma.laporanPencemaran.count({ where: { status: "MENUNGGU" } });
  console.log(`\nSelesai. Laporan MENUNGGU sekarang: ${sesudah}`);
}

main()
  .catch((e) => {
    console.error("GAGAL:", e.message || e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
