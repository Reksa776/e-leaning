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
    const { questionId, answer } = await request.json();

    if (!questionId || answer === undefined) {
      return NextResponse.json({ error: "questionId and answer are required" }, { status: 400 });
    }

    // Get the correct siswa ID from session
    const siswaId = await getSiswaIdFromSession(session.user);
    if (!siswaId) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Check if exam exists and student has access
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: true }
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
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

    if (now < startTime || now > endTime) {
      return NextResponse.json({ error: "Exam is not active" }, { status: 400 });
    }

    // Check if student has an active exam result
    const examResult = await prisma.examResult.findUnique({
      where: {
        examId_siswaId: {
          examId,
          siswaId: siswaId
        }
      }
    });

    if (!examResult || examResult.status !== "in_progress") {
      return NextResponse.json({ error: "Exam not started or already completed" }, { status: 400 });
    }

    // Check if question belongs to this exam
    const question = exam.questions.find(q => q.id === parseInt(questionId));
    if (!question) {
      return NextResponse.json({ error: "Question not found in this exam" }, { status: 404 });
    }

    // Check if answer already exists, update it; otherwise create new
    const existingAnswer = await prisma.answer.findFirst({
      where: {
        questionId: parseInt(questionId),
        resultId: examResult.id
      }
    });

    let savedAnswer;
    if (existingAnswer) {
      // Update existing answer
      savedAnswer = await prisma.answer.update({
        where: { id: existingAnswer.id },
        data: {
          answer: answer.toString(),
          isCorrect: question.type === "multiple_choice" ? answer === question.correctAnswer : null
        }
      });
    } else {
      // Create new answer
      savedAnswer = await prisma.answer.create({
        data: {
          questionId: parseInt(questionId),
          resultId: examResult.id,
          answer: answer.toString(),
          isCorrect: question.type === "multiple_choice" ? answer === question.correctAnswer : null,
          points: question.type === "multiple_choice" && answer === question.correctAnswer ? question.points : 0
        }
      });
    }

    return NextResponse.json({
      message: "Answer submitted successfully",
      answer: savedAnswer
    });
  } catch (error) {
    console.error("Error submitting answer:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// API to complete/submit the exam
export async function PUT(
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

    // Get the correct siswa ID from session
    const siswaId = await getSiswaIdFromSession(session.user);
    if (!siswaId) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Check if student has an active exam result
    const examResult = await prisma.examResult.findUnique({
      where: {
        examId_siswaId: {
          examId,
          siswaId: siswaId
        }
      },
      include: {
        answers: {
          include: {
            question: true
          }
        }
      }
    });

    if (!examResult || examResult.status !== "in_progress") {
      return NextResponse.json({ error: "Exam not started or already completed" }, { status: 400 });
    }

    // Calculate total score for multiple choice questions
    const totalScore = examResult.answers.reduce((sum, answer) => {
      if (answer.question.type === "multiple_choice" && answer.isCorrect) {
        return sum + answer.question.points;
      }
      return sum;
    }, 0);

    // Update exam result to completed
    const updatedResult = await prisma.examResult.update({
      where: { id: examResult.id },
      data: {
        status: "completed",
        submittedAt: new Date(),
        score: totalScore
      }
    });

    return NextResponse.json({
      message: "Exam submitted successfully",
      result: updatedResult
    });
  } catch (error) {
    console.error("Error submitting exam:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
