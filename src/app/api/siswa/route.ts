import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"


export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const nisn = searchParams.get("nisn");

  if (nisn) {
    const siswa = await prisma.siswa.findUnique({
      where: { nisn },
    });
    if (!siswa) {
      return NextResponse.json({ error: "Siswa tidak ditemukan" }, { status: 404 });
    }
    return NextResponse.json(siswa);
  }

  const data = await prisma.siswa.findMany({
    orderBy: { id: "desc" },
  });
  return NextResponse.json(data);
}


export async function POST(req: Request) {
  const body = await req.json()
  const { nisn, nama_lengkap, jenis_kelamin, kelas, alamat } = body

  if (!nisn || !nama_lengkap || !jenis_kelamin || !kelas || !alamat) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 })
  }

  const newSiswa = await prisma.siswa.create({
    data: { nisn, nama_lengkap, jenis_kelamin, kelas, alamat },
  })

  return NextResponse.json(newSiswa)
}
