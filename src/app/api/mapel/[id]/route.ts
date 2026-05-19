import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  try {
    await prisma.mapel.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ message: "Data berhasil dihapus ✅" });
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal menghapus data ❌" },
      { status: 500 }
    );
  }
}


export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  try {
    const body = await request.json();
    const { mapel } = body;

    if (!mapel) {
      return NextResponse.json(
        { message: "mapel wajib diisi" },
        { status: 400 }
      );
    }

    const updated = await prisma.mapel.update({
      where: { id: Number(id) },
      data: {
        mapel
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("PUT /api/siswa/[id] error:", error);
  }
}
