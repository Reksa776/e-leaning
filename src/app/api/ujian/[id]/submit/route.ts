import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSiswaIdFromSession } from "@/lib/user-helpers";

const prisma = new PrismaClient();

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "siswa") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const examId = parseInt(id);
    const { answers } = await request.json();

    // Get the correct siswa ID from session
    const siswaId = await getSiswaIdFromSession(session.user);
    if (!siswaId) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Check if exam exists and student has started it
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: true }
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    const existingResult = await prisma.examResult.findFirst({
      where: {
        examId,
        siswaId
      }
    });

    if (!existingResult || existingResult.status === "completed") {
      return NextResponse.json({ error: "Exam not started or already completed" }, { status: 400 });
    }

    // Process answers and calculate score
    let totalScore = 0;
    const answerRecords = [];

    for (const answer of answers) {
      const question = exam.questions.find(q => q.id === answer.questionId);
      if (!question) continue;

      let isCorrect: boolean | null = false;
      let points = 0;

      if (question.type === "multiple_choice") {
        isCorrect = answer.answer === question.correctAnswer;
        points = isCorrect ? question.points : 0;
      } else if (question.type === "essay") {
        // For essay questions, we'll need manual grading later
        // For now, store the answer but don't assign points automatically
        isCorrect = null; // null means needs manual grading
        points = 0;
      }

      totalScore += points;

      answerRecords.push({
        questionId: question.id,
        answer: answer.answer,
        isCorrect,
        points
      });
    }

    // Update exam result with score and status
    await prisma.examResult.update({
      where: {
        id: existingResult.id
      },
      data: {
        score: totalScore,
        status: "completed",
        submittedAt: new Date()
      }
    });

    // Create answer records
    for (const answerRecord of answerRecords) {
      await prisma.answer.create({
        data: {
          questionId: answerRecord.questionId,
          resultId: existingResult.id,
          answer: answerRecord.answer,
          isCorrect: answerRecord.isCorrect,
          points: answerRecord.points
        }
      });
    }

    return NextResponse.json({
      message: "Exam submitted successfully",
      score: totalScore,
      maxScore: exam.questions.reduce((sum, q) => sum + q.points, 0)
    });
  } catch (error) {
    console.error("Error submitting exam:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
