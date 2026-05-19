import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const data = await prisma.user.findMany({
    orderBy: { id: "desc" },
  })
  return NextResponse.json(data)
}

