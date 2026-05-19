import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getSiswaIdFromSession } from "@/lib/user-helpers";

const prisma = new PrismaClient();

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "siswa") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const examId = parseInt(id);

    // Check if exam exists and student can access it
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: true }
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    // Get the correct siswa ID from session
    const siswaId = await getSiswaIdFromSession(session.user);
    if (!siswaId) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Check if student is in the correct class
    const siswa = await prisma.siswa.findUnique({
      where: { id: siswaId }
    });

    if (!siswa || !exam.kelas) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // exam.kelas is stored as JSON array of class codes
    const allowedClasses = Array.isArray(exam.kelas) ? exam.kelas : [exam.kelas];
    if (!allowedClasses.includes(siswa.kelas)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check if exam is currently active
    const now = new Date();
    const startTime = new Date(exam.startTime);
    const endTime = new Date(exam.endTime);

    if (now < startTime) {
      return NextResponse.json({ error: "Exam has not started yet" }, { status: 400 });
    }

    if (now > endTime) {
      return NextResponse.json({ error: "Exam has ended" }, { status: 400 });
    }

    // Check if student already has a result for this exam
    const existingResult = await prisma.examResult.findUnique({
      where: {
        examId_siswaId: { examId, siswaId }
      }
    });

    if (existingResult?.status === "completed") {
      return NextResponse.json(
        { error: "Exam already completed" },
        { status: 400 }
      );
    }

    const result = await prisma.examResult.upsert({
      where: {
        examId_siswaId: { examId, siswaId }
      },
      update: {
        status: existingResult ? "in_progress" : "in_progress",
        startedAt: existingResult?.startedAt ?? new Date()
      },
      create: {
        examId,
        siswaId,
        status: "in_progress",
        startedAt: new Date()
      }
    });

    // Create empty answer entries for each question if this is a new exam result
    const existingAnswers = await prisma.answer.findMany({
      where: { resultId: result.id }
    });

    if (existingAnswers.length === 0) {
      // Create answer entries for all questions
      const answerData = exam.questions.map(question => ({
        questionId: question.id,
        resultId: result.id,
        answer: "",
        isCorrect: null,
        points: 0
      }));

      await prisma.answer.createMany({
        data: answerData
      });
    }

    return NextResponse.json({ message: "Exam started successfully", result });
  } catch (error) {
    console.error("Error starting exam:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
