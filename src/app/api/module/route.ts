import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const data = await prisma.module.findMany({
    orderBy: { id: "asc" },
  });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { materiId, title, content } = body;

  if (!materiId || !title || !content) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  }

  const newGuru = await prisma.module.create({
    data: { materiId, title, content },
  });

  return NextResponse.json(newGuru);
}
