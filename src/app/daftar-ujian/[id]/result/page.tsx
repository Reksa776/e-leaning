"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useParams, useSearchParams } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { ArrowLeft, CheckCircle, XCircle, Clock, Save } from "lucide-react"
import Link from "next/link"
import { toast } from "sonner"

interface ExamResult {
  id: number
  examId: number
  siswaId: number
  status: string
  score: number | null
  maxScore: number | null
  grade: string | null
  startedAt: string | null
  submittedAt: string | null
  exam: {
    title: string
    mapel: {
      mapel: string
    }
    kelas: {
      kode_kelas: string
    }
    guru: {
      nama_lengkap: string
    }
  }
  siswa: {
    id: number
    nama_lengkap: string
    nisn: string
    kelas: string
  }
  answers: {
    id: number
    questionId: number
    answer: string
    isCorrect: boolean | null
    points: number
    question: {
      id: number
      question: string
      options: string[]
      correctAnswer: string
      points: number
    }
  }[]
}

interface MultipleResults {
  exam: {
    title: string
    mapel: {
      mapel: string
    }
    kelas: {
      kode_kelas: string
    }
    guru: {
      nama_lengkap: string
    }
  }
  results: ExamResult[]
  summary: {
    totalStudents: number
    completed: number
    averageScore: number
  }
}

export default function ExamResultPage() {
  const { data: session, status } = useSession()
  const params = useParams()
  const searchParams = useSearchParams()
  const [result, setResult] = useState<ExamResult | null>(null)
  const [multipleResults, setMultipleResults] = useState<MultipleResults | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [gradingScore, setGradingScore] = useState('')
  const [gradingMaxScore, setGradingMaxScore] = useState('')
  const [gradingGrade, setGradingGrade] = useState('')
  const [gradingAnswers, setGradingAnswers] = useState<{ [key: number]: string }>({})
  const [isGrading, setIsGrading] = useState(false)

  const examId = params.id as string
  const siswaId = searchParams.get('siswaId')

  useEffect(() => {
    if (session && examId) {
      fetchResult()
    }
  }, [session, examId, siswaId])

  const fetchResult = async () => {
    try {
      setLoading(true)
      const url = siswaId
        ? `/api/ujian/${examId}/result?siswaId=${siswaId}`
        : `/api/ujian/${examId}/result`
      const response = await fetch(url)
      if (response.ok) {
        const data = await response.json()
        // Handle different response structures
        if (data.result) {
          // Response has { exam, result } for single result
          setResult({ ...data.result, exam: data.exam })
          setMultipleResults(null)
        } else if (data.results) {
          // Response has { exam, results, summary } for multiple results
          if (siswaId) {
            // If siswaId is specified but still getting multiple results, show error
            setError("Multiple results returned, please specify a student")
          } else {
            // Show list of students for teacher to choose from
            setMultipleResults({
              exam: data.exam,
              results: data.results,
              summary: data.summary
            })
            setResult(null)
          }
        } else {
          setError("Invalid response format")
        }
      } else {
        setError("Failed to fetch result")
      }
    } catch (error) {
      console.error('Error fetching result:', error)
      setError("Network error occurred")
    } finally {
      setLoading(false)
    }
  }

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
              <p className="text-sm text-muted-foreground">Memuat hasil ujian...</p>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  if (!session) {
    return <div>Please sign in</div>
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
              <Button onClick={fetchResult}>Coba Lagi</Button>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  if (!result && !multipleResults) {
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
              <p className="text-muted-foreground">Hasil ujian tidak ditemukan</p>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="default">Selesai</Badge>
      case 'in_progress':
        return <Badge variant="secondary">Sedang Dikerjakan</Badge>
      case 'graded':
        return <Badge variant="outline">Dinilai</Badge>
      default:
        return <Badge variant="secondary">Belum Dikerjakan</Badge>
    }
  }

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return '-'
    return new Date(dateString).toLocaleString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const calculateGrade = (score: number | null, maxScore: number | null) => {
    if (!score || !maxScore) return '-'
    const percentage = (score / maxScore) * 100

    if (percentage >= 85) return 'A'
    if (percentage >= 75) return 'B'
    if (percentage >= 65) return 'C'
    if (percentage >= 55) return 'D'
    return 'E'
  }

  const handleGradeSubmit = async () => {
    if (!result || !siswaId) return

    setIsGrading(true)
    try {
      const gradingData = {
        siswaId: parseInt(siswaId),
        score: gradingScore ? parseFloat(gradingScore) : undefined,
        maxScore: gradingMaxScore ? parseFloat(gradingMaxScore) : undefined,
        grade: gradingGrade || undefined,
        answers: Object.entries(gradingAnswers).map(([answerId, points]) => ({
          id: parseInt(answerId),
          points: parseFloat(points),
          isCorrect: parseFloat(points) > 0
        }))
      }

      const response = await fetch(`/api/ujian/${examId}/result`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(gradingData),
      })

      if (response.ok) {
        toast.success('Penilaian berhasil disimpan!')
        // Refresh the result
        fetchResult()
        // Reset form
        setGradingScore('')
        setGradingMaxScore('')
        setGradingGrade('')
        setGradingAnswers({})
      } else {
        const error = await response.json()
        toast.error(error.error || 'Gagal menyimpan penilaian')
      }
    } catch (error) {
      console.error('Error grading:', error)
      toast.error('Terjadi kesalahan saat menyimpan penilaian')
    } finally {
      setIsGrading(false)
    }
  }

  const handleAnswerPointsChange = (answerId: number, points: string) => {
    setGradingAnswers(prev => ({
      ...prev,
      [answerId]: points
    }))
  }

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
              <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" asChild>
                  <Link href={siswaId ? `/nilai-ujian` : `/daftar-ujian`}>
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Kembali
                  </Link>
                </Button>
                <div>
                  <h1 className="text-2xl font-bold">Hasil Ujian</h1>
                  <p className="text-muted-foreground">
                    {multipleResults ? multipleResults.exam.title : result!.exam?.title || 'Unknown Exam'}
                    {multipleResults ? '' : ` - ${result!.siswa.nama_lengkap}`}
                  </p>
                </div>
              </div>

              {multipleResults ? (
                <>
                  {/* Summary Stats for Multiple Results */}
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Siswa</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{multipleResults.summary.totalStudents}</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Selesai</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{multipleResults.summary.completed}</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Rata-rata Nilai</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{multipleResults.summary.averageScore.toFixed(1)}</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Mata Pelajaran</CardTitle>
                        <CheckCircle className="h-4 w-4 text-muted-foreground" />
                      </CardHeader>
                      <CardContent>
                        <div className="text-2xl font-bold">{multipleResults.exam.mapel.mapel}</div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Students List */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Pilih Siswa untuk Melihat Hasil Detail</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>NISN</TableHead>
                            <TableHead>Nama Siswa</TableHead>
                            <TableHead>Kelas</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Nilai</TableHead>
                            <TableHead>Grade</TableHead>
                            <TableHead>Waktu Selesai</TableHead>
                            <TableHead>Aksi</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {multipleResults.results.map((studentResult) => (
                            <TableRow key={studentResult.id}>
                              <TableCell>{studentResult.siswa.nisn}</TableCell>
                              <TableCell>{studentResult.siswa.nama_lengkap}</TableCell>
                              <TableCell>{studentResult.siswa.kelas}</TableCell>
                              <TableCell>{getStatusBadge(studentResult.status)}</TableCell>
                              <TableCell>
                                {studentResult.status === 'graded' && studentResult.score !== null
                                  ? `${studentResult.score}/${studentResult.maxScore || 0}`
                                  : studentResult.status === 'completed'
                                  ? 'Menunggu Penilaian'
                                  : '-'
                                }
                              </TableCell>
                              <TableCell>
                                {studentResult.status === 'graded' && studentResult.grade
                                  ? studentResult.grade
                                  : studentResult.status === 'completed'
                                  ? 'Menunggu Penilaian'
                                  : '-'
                                }
                              </TableCell>
                              <TableCell>{formatDateTime(studentResult.submittedAt)}</TableCell>
                              <TableCell>
                                <Button variant="outline" size="sm" asChild>
                                  <Link href={`/daftar-ujian/${examId}/result?siswaId=${studentResult.siswaId}`}>
                                    Lihat Detail
                                  </Link>
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>
                </>
              ) : (
                <>
                  {(() => {
                    const totalScore = result!.answers.reduce((sum, answer) => sum + answer.points, 0)
                    const maxPossibleScore = result!.answers.reduce((sum, answer) => sum + answer.question.points, 0)

                    return (
                      <>
                        {/* Summary Cards */}
                        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                          <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">Status</CardTitle>
                              <Clock className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                              <div className="text-2xl font-bold">{getStatusBadge(result!.status)}</div>
                            </CardContent>
                          </Card>
                          <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">Nilai</CardTitle>
                              <CheckCircle className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                              <div className="text-2xl font-bold">
                                {result!.id === 0 ? (
                                  <span className="text-red-600">0/{result!.maxScore || 0}</span>
                                ) : result!.status === 'graded' && result!.score !== null
                                ? `${result!.score}/${result!.maxScore || 0}`
                                : result!.status === 'completed'
                                ? `${totalScore}/${maxPossibleScore}`
                                : '-'
                                }
                              </div>
                            </CardContent>
                          </Card>
                          <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">Grade</CardTitle>
                              <CheckCircle className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                              <div className="text-2xl font-bold">
                                {result!.id === 0 ? (
                                  <span className="text-red-600">E</span>
                                ) : result!.status === 'graded' && result!.grade
                                ? result!.grade
                                : result!.status === 'completed'
                                ? calculateGrade(totalScore, maxPossibleScore)
                                : '-'
                                }
                              </div>
                            </CardContent>
                          </Card>
                          <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                              <CardTitle className="text-sm font-medium">Waktu Selesai</CardTitle>
                              <Clock className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                              <div className="text-2xl font-bold">{formatDateTime(result!.submittedAt)}</div>
                            </CardContent>
                          </Card>
                        </div>

                        {/* Warning for students who didn't take the exam */}
                        {result!.id === 0 && (
                          <Card className="border-red-200 bg-red-50">
                            <CardContent className="pt-6">
                              <div className="flex items-center space-x-2">
                                <XCircle className="h-5 w-5 text-red-600" />
                                <p className="text-red-600 font-medium">Ujian tidak dikerjakan</p>
                              </div>
                            </CardContent>
                          </Card>
                        )}

                        {/* Grading Section for Teachers */}
                        {session.user.role === "guru" && siswaId && (
                          <Card>
                            <CardHeader>
                              <CardTitle>Koreksi Ujian</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-2">
                                  <Label htmlFor="gradingScore">Nilai Akhir</Label>
                                  <Input
                                    id="gradingScore"
                                    type="number"
                                    step="0.1"
                                    placeholder="Masukkan nilai akhir"
                                    value={gradingScore}
                                    onChange={(e) => setGradingScore(e.target.value)}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="gradingMaxScore">Nilai Maksimal</Label>
                                  <Input
                                    id="gradingMaxScore"
                                    type="number"
                                    step="0.1"
                                    placeholder="Masukkan nilai maksimal"
                                    value={gradingMaxScore}
                                    onChange={(e) => setGradingMaxScore(e.target.value)}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="gradingGrade">Grade</Label>
                                  <Input
                                    id="gradingGrade"
                                    placeholder="Masukkan grade (A/B/C/D/E)"
                                    value={gradingGrade}
                                    onChange={(e) => setGradingGrade(e.target.value)}
                                    maxLength={1}
                                  />
                                </div>
                              </div>
                              <Button
                                onClick={handleGradeSubmit}
                                disabled={isGrading}
                                className="w-full"
                              >
                                {isGrading ? (
                                  <>
                                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                                    Menyimpan...
                                  </>
                                ) : (
                                  <>
                                    <Save className="h-4 w-4 mr-2" />
                                    Simpan Penilaian
                                  </>
                                )}
                              </Button>
                            </CardContent>
                          </Card>
                        )}

                        {/* Answers Table */}
                        <Card>
                          <CardHeader>
                            <CardTitle>Detail Jawaban</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>No</TableHead>
                                  <TableHead>Pertanyaan</TableHead>
                                  <TableHead>Jawaban Anda</TableHead>
                                  <TableHead>Jawaban Benar</TableHead>
                                  <TableHead>Status</TableHead>
                                  <TableHead>
                                    {session.user.role === "guru" && siswaId ? "Nilai (Edit)" : "Nilai"}
                                  </TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {result!.answers.map((answer, index) => (
                                  <TableRow key={answer.id}>
                                    <TableCell>{index + 1}</TableCell>
                                    <TableCell className="max-w-xs">
                                      <div className="truncate" title={answer.question.question}>
                                        {answer.question.question}
                                      </div>
                                    </TableCell>
                                    <TableCell>{answer.answer || '-'}</TableCell>
                                    <TableCell>{answer.question.correctAnswer}</TableCell>
                                    <TableCell>
                                      {answer.isCorrect === null ? (
                                        <Badge variant="secondary">Belum Dinilai</Badge>
                                      ) : answer.isCorrect ? (
                                        <Badge variant="default">
                                          <CheckCircle className="h-3 w-3 mr-1" />
                                          Benar
                                        </Badge>
                                      ) : (
                                        <Badge variant="destructive">
                                          <XCircle className="h-3 w-3 mr-1" />
                                          Salah
                                        </Badge>
                                      )}
                                    </TableCell>
                                    <TableCell>
                                      {session.user.role === "guru" && siswaId ? (
                                        <Input
                                          type="number"
                                          step="0.1"
                                          min="0"
                                          max={answer.question.points}
                                          placeholder={`${answer.points}`}
                                          value={gradingAnswers[answer.id] !== undefined ? gradingAnswers[answer.id] : answer.points.toString()}
                                          onChange={(e) => handleAnswerPointsChange(answer.id, e.target.value)}
                                          className="w-20"
                                        />
                                      ) : (
                                        `${answer.points}/${answer.question.points}`
                                      )}
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>
                          </CardContent>
                        </Card>
                      </>
                    )
                  })()}
                </>
              )}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
