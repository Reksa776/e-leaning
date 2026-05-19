import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PrismaClient } from '@prisma/client'
import { getSiswaIdFromSession } from '@/lib/user-helpers'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== 'siswa') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get the correct siswa ID from session
    const siswaId = await getSiswaIdFromSession(session.user)
    if (!siswaId) {
      return NextResponse.json({ error: 'Student not found' }, { status: 404 })
    }

    // Get exam results for this student
    const results = await prisma.examResult.findMany({
      where: {
        siswaId: siswaId
      },
      include: {
        answers: true,
        exam: {
          select: {
            title: true,
            kelas: true,
            questions: true,
            mapel: true,
            guru: true
          }
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    })

    // Transform the data to match the expected format
    const transformedResults = results.map(result => ({
      id: result.id,
      examId: result.examId,
      status: result.status,
      score: result.score,
      maxScore: result.maxScore || result.exam.questions.reduce((sum, q) => sum + q.points, 0), // Use stored maxScore or calculate from questions
      grade: result.grade,
      startedAt: result.startedAt?.toISOString() || null,
      completedAt: result.submittedAt?.toISOString() || null,
      exam: {
        title: result.exam.title,
        mapel: {
          mapel: result.exam.mapel.mapel
        },
        kelas: {
          kode_kelas: (result.exam.kelas as string[]).join(', ')
        },
        guru: {
          nama_lengkap: result.exam.guru.nama_lengkap
        }
      }
    }))

    // Calculate summary statistics
    const totalExams = results.length
    const completedExams = results.filter(r => r.status === 'completed').length
    const gradedExams = results.filter(r => r.status === 'graded').length

    const gradedResults = results.filter(r => r.status === 'graded' && r.score !== null && r.maxScore !== null)
    const totalScore = gradedResults.reduce((sum, r) => sum + (r.score || 0), 0)
    const averageScore = gradedResults.length > 0 ? Math.round((totalScore / gradedResults.length) * 100) / 100 : 0

    // Calculate average grade from stored grades
    const gradedWithGrade = results.filter(r => r.status === 'graded' && r.grade)
    const gradeValues = { 'A': 5, 'B': 4, 'C': 3, 'D': 2, 'E': 1 }
    const totalGradePoints = gradedWithGrade.reduce((sum, r) => sum + (gradeValues[r.grade as keyof typeof gradeValues] || 0), 0)
    const averageGradePoints = gradedWithGrade.length > 0 ? totalGradePoints / gradedWithGrade.length : 0
    const averageGrade = averageGradePoints >= 4.5 ? 'A' : averageGradePoints >= 3.5 ? 'B' : averageGradePoints >= 2.5 ? 'C' : averageGradePoints >= 1.5 ? 'D' : 'E'

    const summary = {
      totalExams,
      completedExams,
      gradedExams,
      totalScore: Math.round(totalScore * 100) / 100,
      averageScore,
      averageGrade
    }

    return NextResponse.json({
      results: transformedResults,
      summary
    })
  } catch (error) {
    console.error('Error fetching exam results:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
