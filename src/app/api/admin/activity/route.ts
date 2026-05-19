import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    // Get user statistics
    const totalUsers = await prisma.user.count()
    const activeUsers = await prisma.user.count({
      where: { status: "active" }
    })
    const pendingUsers = await prisma.user.count({
      where: { status: "pending" }
    })

    // Get users by role
    const usersByRole = await prisma.user.groupBy({
      by: ['role'],
      _count: {
        role: true
      }
    })

    // Get recent user registrations (last 30 days)
    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const recentRegistrations = await prisma.user.findMany({
      where: {
        createdAt: {
          gte: thirtyDaysAgo
        }
      },
      select: {
        createdAt: true,
        role: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    })

    // Get exam statistics
    const totalExams = await prisma.exam.count()
    const activeExams = await prisma.exam.count({
      where: {
        endTime: {
          gt: new Date()
        }
      }
    })

    // Get exam results statistics
    const totalResults = await prisma.examResult.count()
    const completedResults = await prisma.examResult.count({
      where: { status: 'completed' }
    })
    const gradedResults = await prisma.examResult.count({
      where: { status: 'graded' }
    })

    // Get recent exam activity (last 7 days)
    const sevenDaysAgo = new Date()
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

    const recentExamActivity = await prisma.examResult.findMany({
      where: {
        submittedAt: {
          gte: sevenDaysAgo
        }
      },
      select: {
        submittedAt: true,
        status: true
      },
      orderBy: {
        submittedAt: 'desc'
      }
    })

    // Get login activity (if you have login logs, otherwise this might be limited)
    // For now, we'll use user creation dates as proxy for activity

    const activityData = {
      userStats: {
        total: totalUsers,
        active: activeUsers,
        pending: pendingUsers
      },
      usersByRole: usersByRole.map(item => ({
        role: item.role,
        count: item._count.role
      })),
      recentRegistrations: recentRegistrations.map(user => ({
        date: user.createdAt.toISOString().split('T')[0],
        role: user.role
      })),
      examStats: {
        total: totalExams,
        active: activeExams
      },
      resultStats: {
        total: totalResults,
        completed: completedResults,
        graded: gradedResults
      },
      recentActivity: recentExamActivity.map(activity => ({
        date: activity.submittedAt?.toISOString().split('T')[0] || '',
        type: 'exam_submission',
        status: activity.status
      }))
    }

    return NextResponse.json(activityData)
  } catch (error) {
    console.error('Error fetching admin activity data:', error)
    return NextResponse.json(
      { error: 'Failed to fetch activity data' },
      { status: 500 }
    )
  }
}
