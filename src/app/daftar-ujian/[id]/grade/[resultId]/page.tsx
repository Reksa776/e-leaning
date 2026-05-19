"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useParams, useRouter } from "next/navigation";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar";
import { ArrowLeft, Save, CheckCircle } from "lucide-react";
import Link from "next/link";

interface Answer {
  id: number;
  questionId: number;
  answer: string;
  points: number;
  question: {
    type: string;
    question: string;
    options: any;
    correctAnswer: string;
    points: number;
  };
}

interface ExamResult {
  id: number;
  examId: number;
  siswaId: number;
  status: string;
  score: number | null;
  maxScore: number | null;
  siswa: {
    nama_lengkap: string;
    nis: string;
  };
  answers: Answer[];
}

interface ExamData {
  id: number;
  title: string;
  description: string;
  mapel: {
    mapel: string;
  };
  kelas: {
    kode_kelas: string;
  };
  guru: {
    nama_lengkap: string;
  };
}

interface ApiResponse {
  exam: ExamData;
  result: ExamResult;
}

export default function GradingPage() {
  const { data: session, status } = useSession();
  const params = useParams();
  const router = useRouter();
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [grades, setGrades] = useState<{ [key: number]: number }>({});

  const examId = params.id as string;
  const resultId = params.resultId as string;

  useEffect(() => {
    if (session?.user.role === "guru" && examId && resultId) {
      fetchResult();
    }
  }, [session, examId, resultId]);

  const fetchResult = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/ujian/${examId}/grade/${resultId}`);
      if (response.ok) {
        const result = await response.json();
        setData(result);

        // Initialize grades from existing points
        const initialGrades: { [key: number]: number } = {};
        result.result.answers.forEach((answer: Answer) => {
          initialGrades[answer.id] = answer.points;
        });
        setGrades(initialGrades);
      } else {
        const errorData = await response.json();
        setError(errorData.error || "Failed to fetch result");
      }
    } catch (error) {
      console.error("Error fetching result:", error);
      setError("Network error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleGradeChange = (answerId: number, points: number) => {
    setGrades(prev => ({
      ...prev,
      [answerId]: points
    }));
  };

  const calculateTotalScore = () => {
    return Object.values(grades).reduce((sum, points) => sum + points, 0);
  };

  const calculateMaxScore = () => {
    if (!data) return 0;
    return data.result.answers.reduce((sum, answer) => sum + answer.question.points, 0);
  };

  const handleSaveGrades = async () => {
    try {
      setSaving(true);
      const response = await fetch(`/api/ujian/${examId}/grade/${resultId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          grades: Object.entries(grades).map(([answerId, points]) => ({
            answerId: parseInt(answerId),
            points
          }))
        }),
      });

      if (response.ok) {
        // Refresh data
        await fetchResult();
        alert("Nilai berhasil disimpan!");
      } else {
        const errorData = await response.json();
        alert("Gagal menyimpan nilai: " + errorData.error);
      }
    } catch (error) {
      console.error("Error saving grades:", error);
      alert("Terjadi kesalahan saat menyimpan nilai");
    } finally {
      setSaving(false);
    }
  };

  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case "multiple_choice":
        return "Pilihan Ganda";
      case "essay":
        return "Esai";
      default:
        return type;
    }
  };

  if (status === "loading" || loading) {
    return (
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex h-screen items-center justify-center">
            <div className="flex flex-col items-center gap-4">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
              <p className="text-sm text-muted-foreground">Memuat data koreksi...</p>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  if (!session || session.user.role !== "guru") {
    return <div>Access denied</div>;
  }

  if (error) {
    return (
      <SidebarProvider
        style={
          {
            "--sidebar-width": "calc(var(--spacing) * 72)",
            "--header-height": "calc(var(--spacing) * 12)",
          } as React.CSSProperties
        }
      >
        <AppSidebar variant="inset" />
        <SidebarInset>
          <SiteHeader />
          <div className="flex h-screen items-center justify-center">
            <div className="text-center">
              <p className="text-red-500 mb-4">{error}</p>
              <Button onClick={() => router.back()}>Kembali</Button>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  if (!data) {
    return <div>No data available</div>;
  }

  const { exam, result } = data;
  const totalScore = calculateTotalScore();
  const maxScore = calculateMaxScore();

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/daftar-ujian/${examId}/result`}>
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Kembali
                    </Link>
                  </Button>
                  <div>
                    <h1 className="text-2xl font-bold">Koreksi Jawaban</h1>
                    <p className="text-muted-foreground">
                      {exam.title} - {result.siswa.nama_lengkap} ({result.siswa.nis})
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Total Nilai</p>
                    <p className="text-2xl font-bold">{totalScore}/{maxScore}</p>
                  </div>
                  <Button onClick={handleSaveGrades} disabled={saving}>
                    {saving ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                        Menyimpan...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Simpan Nilai
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Questions and Answers */}
              <div className="space-y-6">
                {result.answers.map((answer, index) => (
                  <Card key={answer.id}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">
                            Soal {index + 1} ({getQuestionTypeLabel(answer.question.type)})
                          </CardTitle>
                          <div className="mt-2">
                            <p className="text-sm text-muted-foreground mb-2">Pertanyaan:</p>
                            <div
                              className="prose prose-sm max-w-none"
                              dangerouslySetInnerHTML={{ __html: answer.question.question }}
                            />
                          </div>
                          {answer.question.type === "multiple_choice" && answer.question.options && (
                            <div className="mt-4">
                              <p className="text-sm text-muted-foreground mb-2">Pilihan Jawaban:</p>
                              <div className="space-y-1">
                                {Object.entries(answer.question.options).map(([key, value]) => (
                                  <div key={key} className="flex items-center gap-2">
                                    <Badge variant={key === answer.question.correctAnswer ? "default" : "secondary"}>
                                      {key}
                                    </Badge>
                                    <span>{value as string}</span>
                                    {key === answer.question.correctAnswer && (
                                      <CheckCircle className="h-4 w-4 text-green-500" />
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="ml-4">
                          <Label htmlFor={`points-${answer.id}`}>Nilai</Label>
                          <Input
                            id={`points-${answer.id}`}
                            type="number"
                            min="0"
                            max={answer.question.points}
                            value={grades[answer.id] || 0}
                            onChange={(e) => handleGradeChange(answer.id, parseInt(e.target.value) || 0)}
                            className="w-20 text-center"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            Max: {answer.question.points}
                          </p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Jawaban Siswa:</p>
                        {answer.question.type === "multiple_choice" ? (
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{answer.answer}</Badge>
                            {answer.answer === answer.question.correctAnswer ? (
                              <span className="text-green-600 text-sm">✓ Benar</span>
                            ) : (
                              <span className="text-red-600 text-sm">✗ Salah</span>
                            )}
                          </div>
                        ) : (
                          <Textarea
                            value={answer.answer}
                            readOnly
                            className="min-h-[100px]"
                          />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
