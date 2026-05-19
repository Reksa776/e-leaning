import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;

  try {
    await prisma.guru.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ message: "Data berhasil dihapus ✅" });
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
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
    const { nip, nama_lengkap, jenis_kelamin, mapel, kelas_yang_diajarkan, wali_kelas, jabatan, alamat  } = body;

    if (!nip || !nama_lengkap) {
      return NextResponse.json(
        { message: "nip dan nama_lengkap wajib diisi" },
        { status: 400 }
      );
    }

    const updated = await prisma.guru.update({
      where: { id: Number(id) },
      data: {
        nip,
        nama_lengkap,
        jenis_kelamin: jenis_kelamin || "",
        jabatan: jabatan || "",
        mapel,
        kelas_yang_diajarkan,
        wali_kelas,
        alamat: alamat || "",
      },
    });

    return NextResponse.json(updated);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.error("PUT /api/guru/[id] error:", error);
    if (error?.code === "P2025") {
      return NextResponse.json({ message: "Record not found" }, { status: 404 });
    }
    if (error?.code === "P2002") {
      return NextResponse.json({ message: "NIP already exists" }, { status: 409 });
    }
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
