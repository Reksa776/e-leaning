import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    const mapels = await prisma.mapel.findMany({
      orderBy: { mapel: "asc" },
    });
    return NextResponse.json(mapels);
  } catch (error) {
    console.error("Error fetching mapels:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const body = await req.json()
  const { mapel } = body

  if (!mapel ) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 })
  }

  const newGuru = await prisma.mapel.create({
    data: {mapel},
  })

  return NextResponse.json(newGuru)
}
