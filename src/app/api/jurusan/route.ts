import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"


export async function GET() {
  const data = await prisma.jurusan.findMany({
    orderBy: { id: "desc" },
  })
  return NextResponse.json(data)
}


export async function POST(req: Request) {
  const body = await req.json()
  const { jurusan } = body

  if (!jurusan) {
    return NextResponse.json({ error: "Data tidak lengkap" }, { status: 400 })
  }

  const newGuru = await prisma.jurusan.create({
    data: { jurusan },
  })

  return NextResponse.json(newGuru)
}
