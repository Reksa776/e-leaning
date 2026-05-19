import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getGuruIdFromSession } from "@/lib/user-helpers";

const prisma = new PrismaClient();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; resultId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "guru") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, resultId } = await params;
    const examId = parseInt(id);
    const resultIdNum = parseInt(resultId);

    // Check if exam exists and teacher owns it
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { guru: true }
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    const guruId = await getGuruIdFromSession(session.user);
    if (!guruId || exam.guruId !== guruId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get the result with answers
    const result = await prisma.examResult.findUnique({
      where: { id: resultIdNum },
      include: {
        siswa: true,
        answers: {
          include: {
            question: true
          },
          orderBy: { questionId: "asc" }
        }
      }
    });

    if (!result || result.examId !== examId) {
      return NextResponse.json({ error: "Result not found" }, { status: 404 });
    }

    return NextResponse.json({
      exam,
      result
    });
  } catch (error) {
    console.error("Error fetching result for grading:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; resultId: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "guru") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id, resultId } = await params;
    const examId = parseInt(id);
    const resultIdNum = parseInt(resultId);

    // Check if exam exists and teacher owns it
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { guru: true }
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    const guruId = await getGuruIdFromSession(session.user);
    if (!guruId || exam.guruId !== guruId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get the result
    const result = await prisma.examResult.findUnique({
      where: { id: resultIdNum },
      include: {
        answers: {
          include: {
            question: true
          }
        }
      }
    });

    if (!result || result.examId !== examId) {
      return NextResponse.json({ error: "Result not found" }, { status: 404 });
    }

    const { grades } = await request.json();

    if (!grades || !Array.isArray(grades)) {
      return NextResponse.json({ error: "Invalid grades data" }, { status: 400 });
    }

    // Update points for each answer
    let totalScore = 0;
    for (const grade of grades) {
      await prisma.answer.update({
        where: { id: grade.answerId },
        data: { points: grade.points }
      });
      totalScore += grade.points;
    }

    // Calculate max score
    const maxScore = result.answers.reduce((sum, answer) => sum + answer.question.points, 0);

    // Calculate grade
    const calculateGrade = (score: number, maxScore: number) => {
      const percentage = (score / maxScore) * 100;
      if (percentage >= 85) return 'A';
      if (percentage >= 75) return 'B';
      if (percentage >= 65) return 'C';
      if (percentage >= 55) return 'D';
      return 'E';
    };

    const grade = calculateGrade(totalScore, maxScore);

    // Update the result with total score, max score, grade and status
    await prisma.examResult.update({
      where: { id: resultIdNum },
      data: {
        score: totalScore,
        maxScore: maxScore,
        grade: grade,
        status: "graded",
        updatedAt: new Date()
      }
    });

    return NextResponse.json({
      success: true,
      totalScore,
      maxScore
    });
  } catch (error) {
    console.error("Error updating grades:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
