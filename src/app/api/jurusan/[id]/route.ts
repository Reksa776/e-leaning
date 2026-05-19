import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  try {
    await prisma.jurusan.delete({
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
    const { jurusan } = body;

    if (!jurusan) {
      return NextResponse.json(
        { message: "jurusan wajib diisi" },
        { status: 400 }
      );
    }

    const updated = await prisma.jurusan.update({
      where: { id: Number(id) },
      data: {
        jurusan
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("PUT /api/siswa/[id] error:", error);
  }
}
