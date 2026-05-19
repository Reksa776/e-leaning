import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const username = "admin";
  const password = "admin";

  // Cek apakah admin sudah ada
  const existingAdmin = await prisma.user.findUnique({
    where: { username },
  });

  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.user.create({
      data: {
        username,
        password: hashedPassword,
        name : username,
        role: "admin",
        status: "active",
      },
    });

    console.log("✅ Admin default berhasil dibuat!");
  } else {
    console.log("⚠️ Admin sudah ada, tidak perlu dibuat ulang.");
  }

  // Add test data
  // Add a siswa
  const existingSiswa = await prisma.siswa.findUnique({
    where: { nisn: "12345" },
  });

  if (!existingSiswa) {
    await prisma.siswa.create({
      data: {
        nisn: "12345",
        nama_lengkap: "Test Siswa",
        jenis_kelamin: "L",
        kelas: "10A",
        alamat: "Test Alamat",
      },
    });
    console.log("✅ Test Siswa berhasil dibuat!");
  }

  // Add a materi
  const existingMateri = await prisma.materi.findUnique({
    where: { title: "Test Materi" },
  });

  if (!existingMateri) {
    await prisma.materi.create({
      data: {
        title: "Test Materi",
        description: "Deskripsi Test",
        kelas: ["10A", "10B"],
        image: null,
      },
    });
    console.log("✅ Test Materi berhasil dibuat!");
  }

  // Add another materi not for 10A
  const existingMateri2 = await prisma.materi.findUnique({
    where: { title: "Test Materi 2" },
  });

  if (!existingMateri2) {
    await prisma.materi.create({
      data: {
        title: "Test Materi 2",
        description: "Deskripsi Test 2",
        kelas: ["11A"],
        image: null,
      },
    });
    console.log("✅ Test Materi 2 berhasil dibuat!");
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
