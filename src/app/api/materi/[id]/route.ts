import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

// UPDATE
export async function PUT(req: Request, { params }: any) {
  const id = Number(params.id);
  const { title, deskripsi, image, kelas } = await req.json();

  const materiDB = await prisma.materi.findUnique({ where: { id } });

  if (materiDB?.image) {
    const filePath = path.join(process.cwd(), "public", materiDB.image);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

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
    const materi = await prisma.materi.update({
      where: { id },
      data: {
        title,
        description: deskripsi,
        image: imagePath,
        kelas: kelas,
      },
    });
    return NextResponse.json(materi);
  }

  const materi = await prisma.materi.update({
    where: { id },
    data: {
      title,
      description: deskripsi,
      kelas: kelas,
    },
  });

  return NextResponse.json(materi);
}

// DELETE
export async function DELETE(req: Request, { params }: any) {
  const id = Number(params.id);
  const materi = await prisma.materi.findUnique({ where: { id } });

  if (materi?.image) {
    const filePath = path.join(process.cwd(), "public", materi.image);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }

  await prisma.materi.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
