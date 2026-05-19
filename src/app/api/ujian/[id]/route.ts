import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getGuruIdFromSession, getSiswaIdFromSession } from "@/lib/user-helpers";

const prisma = new PrismaClient();

function toLocalDate(dateString: string) {
  return new Date(dateString + ":00+07:00")
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const examId = parseInt(id);
    const role = session.user.role;

    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        questions: {
          orderBy: { id: "asc" }
        },
        mapel: true,
        guru: true,
      }
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    // Check permissions
    if (role === "guru" && exam.guruId !== parseInt(session.user.id)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (role === "siswa") {
      // Get the correct siswa ID from session
      const siswaId = await getSiswaIdFromSession(session.user);
      if (!siswaId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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
    }

    return NextResponse.json(exam);
  } catch (error) {
    console.error("Error fetching exam:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "guru") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const examId = parseInt(id);
    const { title, description, mapelId, kelas, startTime, endTime, duration, questions } = await request.json();

    // Get the correct guru ID from session
    const guruId = await getGuruIdFromSession(session.user);
    if (!guruId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check if exam belongs to the teacher
    const existingExam = await prisma.exam.findUnique({
      where: { id: examId },
      include: { questions: true }
    });

    if (!existingExam || existingExam.guruId !== guruId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Update exam
    const exam = await prisma.exam.update({
      where: { id: examId },
      data: {
        title,
        description,
        mapelId: mapelId ? parseInt(mapelId) : undefined,
        kelas: kelas || undefined,
        startTime: toLocalDate(startTime),
        endTime: toLocalDate(endTime),
        duration: parseInt(duration),
      },
      include: {
        questions: true,
        mapel: true,
        guru: true
      }
    });

    // Update questions if provided
    if (questions) {
      // Delete existing questions
      await prisma.question.deleteMany({
        where: { examId }
      });

      // Create new questions
      await prisma.question.createMany({
        data: questions.map((q: any) => ({
          examId,
          type: q.type,
          question: q.question,
          options: q.options ? JSON.stringify(q.options) : null,
          correctAnswer: q.correctAnswer,
          points: q.points || 1
        }))
      });

      // Fetch updated questions
      const updatedExam = await prisma.exam.findUnique({
        where: { id: examId },
        include: {
          questions: { orderBy: { id: "asc" } },
          mapel: true,
          guru: true
        }
      });

      return NextResponse.json(updatedExam);
    }

    return NextResponse.json(exam);
  } catch (error) {
    console.error("Error updating exam:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "guru") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const examId = parseInt(id);

    // Get the correct guru ID from session
    const guruId = await getGuruIdFromSession(session.user);
    if (!guruId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check if exam belongs to the teacher
    const exam = await prisma.exam.findUnique({
      where: { id: examId }
    });

    if (!exam || exam.guruId !== guruId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Delete exam (cascade will handle related records)
    await prisma.exam.delete({
      where: { id: examId }
    });

    return NextResponse.json({ message: "Exam deleted successfully" });
  } catch (error) {
    console.error("Error deleting exam:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
