import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  try {
    await prisma.siswa.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ message: "Data berhasil dihapus ✅" });
  } catch (error) {
    console.error("DELETE /api/siswa/[id] error:", error);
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
    const { nisn, nama_lengkap, jenis_kelamin, kelas, alamat } = body;

    if (!nisn || !nama_lengkap) {
      return NextResponse.json(
        { message: "nisn dan nama_lengkap wajib diisi" },
        { status: 400 }
      );
    }

    const updated = await prisma.siswa.update({
      where: { id: Number(id) },
      data: {
        nisn,
        nama_lengkap,
        jenis_kelamin: jenis_kelamin || "",
        kelas,
        alamat: alamat || "",
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("PUT /api/siswa/[id] error:", error);

    if (error?.code === "P2025") {
      return NextResponse.json({ message: "Record not found" }, { status: 404 });
    }
    if (error?.code === "P2002") {
      return NextResponse.json({ message: "NISN already exists" }, { status: 409 });
    }

    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
