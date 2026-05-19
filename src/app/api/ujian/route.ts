import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'
import { getGuruIdFromSession, getSiswaIdFromSession } from '@/lib/user-helpers'

const prisma = new PrismaClient()

function toLocalDate(dateString: string) {
  return new Date(dateString + ":00+07:00")
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.user.role === 'guru') {
      // Get the correct guru ID from session
      const guruId = await getGuruIdFromSession(session.user)
      if (!guruId) {
        return NextResponse.json({ error: 'Teacher not found' }, { status: 404 })
      }

      // Get exams created by this teacher
      const exams = await prisma.exam.findMany({
        where: {
          guruId: guruId
        },
        include: {
          mapel: true,
          guru: true,
          questions: true,
          results: true
        },
        orderBy: {
          createdAt: 'desc'
        }
      })

      return NextResponse.json(exams)
    } else if (session.user.role === 'siswa') {
      // Get the correct siswa ID from session
      const siswaId = await getSiswaIdFromSession(session.user)
      if (!siswaId) {
        return NextResponse.json({ error: 'Student not found' }, { status: 404 })
      }

      // Get student info to find their class
      const siswa = await prisma.siswa.findUnique({
        where: {
          id: siswaId
        }
      })

      if (!siswa) {
        return NextResponse.json({ error: 'Student not found' }, { status: 404 })
      }

      // Find the class by kode_kelas to get the id
      const kelas = await prisma.kelas.findUnique({
        where: {
          kode_kelas: siswa.kelas
        }
      })

      if (!kelas) {
        return NextResponse.json({ error: 'Class not found' }, { status: 404 })
      }

      // Get all exams and filter by student's class
      const allExams = await prisma.exam.findMany({
        include: {
          mapel: true,
          guru: true,
          questions: true,
          results: {
            where: {
              siswaId: siswaId
            }
          }
        },
        orderBy: {
          startTime: 'asc'
        }
      })

      // Filter exams where kelas contains the student's class
      const exams = allExams.filter(exam => {
        const kelasArray = exam.kelas as string[]
        return kelasArray && kelasArray.includes(siswa.kelas)
      })

      return NextResponse.json(exams)
    }

    return NextResponse.json({ error: 'Invalid role' }, { status: 403 })
  } catch (error) {
    console.error('Error fetching exams:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'guru') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get the correct guru ID from session
    const guruId = await getGuruIdFromSession(session.user)
    if (!guruId) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 })
    }

    const body = await request.json()
    const { title, description, mapelId, kelas, startTime, endTime, duration, questions } = body

    if (!title || !mapelId || !kelas || !startTime || !endTime || !duration || !questions) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Create exam
    const exam = await prisma.exam.create({
      data: {
        title,
        description,
        mapelId: parseInt(mapelId),
        kelas,
        guruId: guruId,
        startTime: toLocalDate(startTime),
        endTime: toLocalDate(endTime),
        duration: parseInt(duration),
        questions: {
          create: questions.map((q: any) => ({
            type: q.type,
            question: q.question,
            options: q.options,
            correctAnswer: q.correctAnswer,
            points: q.points
          }))
        }
      },
      include: {
        questions: true
      }
    })

    return NextResponse.json(exam, { status: 201 })
  } catch (error) {
    console.error('Error creating exam:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
