import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const data = await prisma.guru.findMany({
    orderBy: { id: "desc" },
  })
  return NextResponse.json(data)
}

export async function POST(req: Request) {
  const body = await req.json()
  const { nip, nama_lengkap, jenis_kelamin, mapel, kelas_yang_diajarkan, wali_kelas, jabatan, alamat } = body

  if (!nip || !nama_lengkap || !jenis_kelamin || !mapel || !kelas_yang_diajarkan || !wali_kelas || !jabatan || !alamat) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 })
  }

  const newGuru = await prisma.guru.create({
    data: { nip, nama_lengkap, jenis_kelamin, mapel, kelas_yang_diajarkan, wali_kelas, jabatan, alamat },
  })

  return NextResponse.json(newGuru)
}
