import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
  // ambil user yang sudah ada sebagai penulis
  const user = await prisma.user.findFirst();
  if (!user) throw new Error("Belum ada user, buat user dulu");

  await prisma.post.createMany({
    data: [
      {
        authorId: user.id,
        content: "Hari ini panen rumput laut di zona A, hasilnya bagus!",
        topic: "Budidaya",
        status: "TAMPIL",
      },
      {
        authorId: user.id,
        content: "Ada limbah plastik di pesisir, ada yang bisa bantu bersih-bersih?",
        topic: "Pencemaran",
        status: "TAMPIL",
      },
      {
        authorId: user.id,
        content: "Postingan ini melanggar aturan komunitas (dummy).",
        topic: "Umum",
        status: "DISEMBUNYIKAN",
      },
    ],
  });
}

main().finally(() => prisma.$disconnect());