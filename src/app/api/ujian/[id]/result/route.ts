import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getGuruIdFromSession, getSiswaIdFromSession } from "@/lib/user-helpers";

const prisma = new PrismaClient();

export async function POST(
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
    if (role !== "guru") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const guruId = await getGuruIdFromSession(session.user);
    if (!guruId) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    // Check if exam belongs to this teacher
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      select: { guruId: true }
    });

    if (!exam || exam.guruId !== guruId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { siswaId, score, maxScore, grade, answers } = body;

    if (!siswaId) {
      return NextResponse.json({ error: "siswaId is required" }, { status: 400 });
    }

    // Find the exam result
    const existingResult = await prisma.examResult.findFirst({
      where: {
        examId,
        siswaId: parseInt(siswaId)
      },
      include: {
        answers: true
      }
    });

    if (!existingResult) {
      return NextResponse.json({ error: "Exam result not found" }, { status: 404 });
    }

    // Update the exam result
    const updateData: any = {
      status: 'graded'
    };

    if (score !== undefined) updateData.score = parseFloat(score);
    if (maxScore !== undefined) updateData.maxScore = parseFloat(maxScore);
    if (grade !== undefined) updateData.grade = grade;

    // Update individual answers if provided
    if (answers && Array.isArray(answers)) {
      for (const answerUpdate of answers) {
        if (answerUpdate.id && answerUpdate.points !== undefined) {
          await prisma.answer.update({
            where: { id: answerUpdate.id },
            data: {
              points: parseFloat(answerUpdate.points),
              isCorrect: answerUpdate.isCorrect !== undefined ? answerUpdate.isCorrect : null
            }
          });
        }
      }
    }

    const updatedResult = await prisma.examResult.update({
      where: { id: existingResult.id },
      data: updateData,
      include: {
        exam: {
          select: {
            id: true,
            title: true,
            description: true,
            kelas: true,
            mapel: true,
            guru: true
          }
        },
        siswa: true,
        answers: {
          include: {
            question: true
          },
          orderBy: { questionId: "asc" }
        }
      }
    });

    return NextResponse.json({
      exam,
      result: updatedResult
    });

  } catch (error) {
    console.error("Error grading exam:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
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

    // Check if exam exists
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      select: {
        id: true,
        title: true,
        description: true,
        kelas: true,
        guruId: true,
        guru: true,
        mapel: true,
        endTime: true
      }
    });

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    const role = session.user.role;

    if (role === "guru") {
      // Teachers can see all results for their exams
      const guruId = await getGuruIdFromSession(session.user);
      if (!guruId || exam.guruId !== guruId) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }

      const url = new URL(request.url);
      const siswaId = url.searchParams.get('siswaId');

      if (siswaId) {
        // Return specific student's result
        const result = await prisma.examResult.findFirst({
          where: {
            examId,
            siswaId: parseInt(siswaId)
          },
          include: {
            exam: {
              select: {
                id: true,
                title: true,
                description: true,
                kelas: true,
                mapel: true,
                guru: true
              }
            },
            siswa: true,
            answers: {
              include: {
                question: true
              },
              orderBy: { questionId: "asc" }
            }
          }
        });

        if (!result) {
          return NextResponse.json({ error: "Result not found" }, { status: 404 });
        }

        return NextResponse.json({
          exam,
          result
        });
      } else {
        // Return all results
        const results = await prisma.examResult.findMany({
          where: { examId },
          include: {
            siswa: true,
            answers: {
              include: {
                question: true
              }
            }
          },
          orderBy: { submittedAt: "desc" }
        });

        return NextResponse.json({
          exam,
          results,
          summary: {
            totalStudents: results.length,
            completed: results.filter(r => r.status === "completed").length,
            averageScore: results.length > 0
              ? Math.round(results.reduce((sum, r) => sum + (r.score || 0), 0) / results.length)
              : 0
          }
        });
      }
    } else if (role === "siswa") {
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

      // Students can only see their own results
      let result = await prisma.examResult.findFirst({
        where: {
          examId,
          siswaId: siswaId
        },
        include: {
          exam: {
            select: {
              id: true,
              title: true,
              description: true,
              kelas: true,
              mapel: true,
              guru: true
            }
          },
          siswa: true,
          answers: {
            include: {
              question: true
            },
            orderBy: { questionId: "asc" }
          }
        }
      });

      // Check if exam has ended
      const now = new Date();
      const endTime = new Date(exam.endTime);

      if (!result && now > endTime) {
        // Exam has ended but student hasn't taken it - create a "not taken" result
        const siswa = await prisma.siswa.findUnique({
          where: { id: parseInt(session.user.id) }
        });

        if (!siswa) {
          return NextResponse.json({ error: "Student not found" }, { status: 404 });
        }

        // Get exam questions to create empty answers
        const examWithQuestions = await prisma.exam.findUnique({
          where: { id: examId },
          include: { questions: true }
        });

        if (!examWithQuestions) {
          return NextResponse.json({ error: "Exam not found" }, { status: 404 });
        }

        // Create empty answers for all questions
        const emptyAnswers = examWithQuestions.questions.map(question => ({
          id: 0,
          createdAt: new Date(),
          questionId: question.id,
          resultId: 0,
          answer: "",
          isCorrect: false,
          points: 0,
          question: {
            id: question.id,
            examId: question.examId,
            createdAt: new Date(),
            question: question.question,
            type: question.type,
            options: question.options,
            correctAnswer: question.correctAnswer,
            points: question.points
          }
        }));

        // Create a mock result for students who didn't take the exam
        result = {
          id: 0, // Mock ID
          createdAt: new Date(),
          updatedAt: new Date(),
          examId,
          siswaId: parseInt(session.user.id),
          status: "completed", // Use valid status
          score: 0,
          maxScore: examWithQuestions.questions.reduce((sum, q) => sum + q.points, 0),
          grade: "E",
          startedAt: null,
          submittedAt: null,
          exam: {
            id: exam.id,
            title: exam.title,
            description: exam.description,
            kelas: exam.kelas,
            mapel: exam.mapel,
            guru: exam.guru
          },
          siswa: {
            id: siswa.id,
            createdAt: siswa.createdAt,
            nama_lengkap: siswa.nama_lengkap,
            nisn: siswa.nisn,
            kelas: siswa.kelas,
            jenis_kelamin: siswa.jenis_kelamin,
            alamat: siswa.alamat
          },
          answers: emptyAnswers
        };
      } else if (!result) {
        return NextResponse.json({ error: "Result not found" }, { status: 404 });
      }

      return NextResponse.json({
        exam,
        result
      });
    } else {
      // Admin can see all results
      const results = await prisma.examResult.findMany({
        where: { examId },
        include: {
          siswa: true,
          answers: {
            include: {
              question: true
            }
          }
        },
        orderBy: { submittedAt: "desc" }
      });

      return NextResponse.json({
        exam,
        results,
        summary: {
          totalStudents: results.length,
          completed: results.filter(r => r.status === "completed").length,
          averageScore: results.length > 0
            ? Math.round(results.reduce((sum, r) => sum + (r.score || 0), 0) / results.length)
            : 0
        }
      });
    }
  } catch (error) {
    console.error("Error fetching exam results:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
