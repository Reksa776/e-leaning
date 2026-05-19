import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  try {
    await prisma.kelas.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ message: "Data berhasil dihapus ✅" });
  } catch (error) {
    console.log(error);
    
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
    const { kode_kelas, jurusanId } = body;

    if (!kode_kelas ) {
      return NextResponse.json(
        { message: "kode kelas wajib diisi" },
        { status: 400 }
      );
    }

    const updated = await prisma.kelas.update({
      where: { id: Number(id) },
      data: {
        kode_kelas, jurusanId
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("PUT /api/guru/[id] error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
