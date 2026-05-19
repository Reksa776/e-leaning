import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'guru') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Find the teacher
    const teacher = await prisma.guru.findUnique({
      where: { nip: session.user.username },
    })

    if (!teacher) {
      return NextResponse.json({ error: 'Teacher not found' }, { status: 404 })
    }

    // Get all exam results for exams created by this teacher
    const results = await prisma.examResult.findMany({
      where: {
        exam: {
          guruId: teacher.id
        }
      },
      include: {
        exam: {
          include: {
            mapel: true,
            guru: true
          }
        },
        siswa: {
          select: {
            id: true,
            nama_lengkap: true,
            nisn: true,
            kelas: true
          }
        }
      },
      orderBy: [
        { exam: { title: 'asc' } },
        { siswa: { nama_lengkap: 'asc' } }
      ]
    })

    // Calculate summary stats
    const totalResults = results.length
    const completedResults = results.filter(r => r.status === 'completed' || r.status === 'graded').length
    const gradedResults = results.filter(r => r.status === 'graded').length
    const totalScore = results
      .filter(r => r.score !== null)
      .reduce((sum, r) => sum + (r.score || 0), 0)
    const averageScore = gradedResults > 0 ? totalScore / gradedResults : 0

    // Calculate average grade
    const grades = results
      .filter(r => r.grade)
      .map(r => r.grade!)
    const gradeCounts = grades.reduce((acc, grade) => {
      acc[grade] = (acc[grade] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    const averageGrade = Object.keys(gradeCounts).length > 0
      ? Object.keys(gradeCounts).reduce((a, b) =>
          gradeCounts[a] > gradeCounts[b] ? a : b
        )
      : '-'

    const summary = {
      totalResults,
      completedResults,
      gradedResults,
      totalScore: totalScore.toFixed(1),
      averageScore: averageScore.toFixed(1),
      averageGrade
    }

    return NextResponse.json({
      results,
      summary
    })
  } catch (error) {
    console.error('Error fetching teacher results:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
