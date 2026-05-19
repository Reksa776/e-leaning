import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const data = await prisma.kelas.findMany({
    orderBy: { id: "desc" },
  })
  return NextResponse.json(data)
}

export async function POST(req: Request) {
  const body = await req.json()
  const { kode_kelas, jurusanId } = body

  if (!kode_kelas || !jurusanId ) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 })
  }

  const newGuru = await prisma.kelas.create({
    data: { kode_kelas, jurusanId },
  })

  return NextResponse.json(newGuru)
}
