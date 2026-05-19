import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
  const { title, deskripsi, image, kelas, userId } = await req.json();

  let imagePath = null;

  if (image) {
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    const dirPath = path.join(process.cwd(), "public/materi");
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    const fileName = `${Date.now()}.jpg`;
    const uploadPath = path.join(dirPath, fileName);
    fs.writeFileSync(uploadPath, buffer);

    imagePath = `/materi/${fileName}`;
  }

  const materi = await prisma.materi.create({
    data: {
      title,
      description: deskripsi,
      image: imagePath,
      kelas,
      userId: Number(userId)
    },
  });

  return NextResponse.json(materi);
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const kelas = searchParams.get("kelas");
const userId = searchParams.get("userId");

  let whereClause: any = {};
  if (kelas) {
    whereClause = {
      kelas: {
        array_contains: kelas,
      },
    };
  }
  if (userId) {
    whereClause.userId = Number(userId);
  }

  const materi = await prisma.materi.findMany({
    where: whereClause,
    orderBy: { id: "desc" },
  });
  return NextResponse.json(materi);
}
