import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = await prisma.module.findUnique({
    where: { id: Number(id) },
  });
  if (!data) {
    return NextResponse.json({ error: "Module not found" }, { status: 404 });
  }
  return NextResponse.json(data);
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const { title, content } = body;

  if (!title || !content) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 });
  }

  const updatedModule = await prisma.module.update({
    where: { id: Number(id) },
    data: { title, content },
  });

  return NextResponse.json(updatedModule);
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.module.delete({
    where: { id: Number(id) },
  });
  return NextResponse.json({ message: "Module deleted" });
}
