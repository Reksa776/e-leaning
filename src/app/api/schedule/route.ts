import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { image } = await req.json();

  let imagePath = null;

  if (image) {
    const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
    const buffer = Buffer.from(base64Data, "base64");

    const dirPath = path.join(process.cwd(), "public/schedule");
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
    }

    const fileName = `schedule_${Date.now()}.jpg`;
    const uploadPath = path.join(dirPath, fileName);
    fs.writeFileSync(uploadPath, buffer);

    imagePath = `/schedule/${fileName}`;
  }

  // Assuming only one schedule, update or create
  const existingSchedule = await prisma.schedule.findFirst();
  let schedule;
  if (existingSchedule) {
    schedule = await prisma.schedule.update({
      where: { id: existingSchedule.id },
      data: { image: imagePath },
    });
  } else {
    schedule = await prisma.schedule.create({
      data: { image: imagePath },
    });
  }

  return NextResponse.json(schedule);
}

export async function GET() {
  const schedule = await prisma.schedule.findFirst({
    orderBy: { updatedAt: "desc" },
  });
  return NextResponse.json(schedule);
}
