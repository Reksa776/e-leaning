"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useParams } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { ArrowLeft, Users, FileText, Clock, CheckCircle, XCircle, Play, Eye } from "lucide-react"
import Link from "next/link"

interface Exam {
  id: number
  title: string
  description: string
  startTime: string
  endTime: string
  duration: number
  mapel: {
    mapel: string
  }
  kelas: {
    kode_kelas: string
  }
  guru: {
    nama_lengkap: string
  }
  questions: {
    id: number
    question: string
    options: string[]
    points: number
  }[]
  results?: {
    id: number
    status: string
    score: number | null
    submittedAt: string | null
  }[]
}

export default function ExamDetailPage() {
  const { data: session, status } = useSession()
  const params = useParams()
  const [exam, setExam] = useState<Exam | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const examId = params.id as string

  useEffect(() => {
    if (session && examId) {
      fetchExam()
    }
  }, [session, examId])

  const fetchExam = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/ujian/${examId}`)
      if (response.ok) {
        const data = await response.json()
        setExam(data)
      } else {
        setError("Failed to fetch exam")
      }
    } catch (error) {
      console.error('Error fetching exam:', error)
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
              <p className="text-sm text-muted-foreground">Memuat detail ujian...</p>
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
              <Button onClick={fetchExam}>Coba Lagi</Button>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  if (!exam) {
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
              <p className="text-muted-foreground">Ujian tidak ditemukan</p>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    )
  }

  const hasStudentTakenExam = (results?: Exam['results']) => {
    return results && results.length > 0
  }

  const isExamActive = (startTime: string, endTime: string) => {
    const now = new Date().getTime();
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();

    return now >= start && now <= end;
  };

  const isExamUpcoming = (startTime: string) => {
    const now = new Date()
    const start = new Date(startTime)
    return now < start
  }

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getStudentResult = () => {
    if (session?.user.role === "siswa" && exam.results && exam.results.length > 0) {
      return exam.results[0]
    }
    return null
  }

  const studentResult = getStudentResult()
  const taken = hasStudentTakenExam(exam.results)
  const active = isExamActive(exam.startTime, exam.endTime)
  const upcoming = isExamUpcoming(exam.startTime)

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
                  <Link href="/daftar-ujian">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Kembali
                  </Link>
                </Button>
                <div>
                  <h1 className="text-2xl font-bold">{exam.title}</h1>
                  <p className="text-muted-foreground">
                    {exam.mapel.mapel} - {exam.kelas.kode_kelas}
                  </p>
                </div>
              </div>

              {/* Exam Info Cards */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Guru</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{exam.guru.nama_lengkap}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Jumlah Soal</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{exam.questions.length}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Durasi</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{exam.duration} menit</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Status</CardTitle>
                    {active ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : upcoming ? (
                      <Clock className="h-4 w-4 text-yellow-500" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-500" />
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {active ? (
                        <Badge variant="default">Aktif</Badge>
                      ) : upcoming ? (
                        <Badge variant="secondary">Akan Datang</Badge>
                      ) : (
                        <Badge variant="destructive">Berakhir</Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Exam Details */}
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Informasi Ujian</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Deskripsi</label>
                      <p className="text-sm text-muted-foreground mt-1">
                        {exam.description || "Tidak ada deskripsi"}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Waktu Mulai</label>
                      <p className="text-sm text-muted-foreground mt-1">
                        {formatDateTime(exam.startTime)}
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-medium">Waktu Berakhir</label>
                      <p className="text-sm text-muted-foreground mt-1">
                        {formatDateTime(exam.endTime)}
                      </p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Aksi</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {session.user.role === "guru" ? (
                      <div className="space-y-2">
                        <Button className="w-full" variant="outline" asChild>
                          <Link href={`/daftar-ujian/${exam.id}/grade`}>
                            <Eye className="h-4 w-4 mr-2" />
                            Lihat Hasil Siswa
                          </Link>
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {taken && studentResult ? (
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Badge variant={studentResult.status === 'graded' ? 'default' : 'secondary'}>
                                {studentResult.status === 'graded' ? 'Dinilai' :
                                  studentResult.status === 'completed' ? 'Selesai' : 'Sedang Dikerjakan'}
                              </Badge>
                              {studentResult.score !== null && (
                                <span className="text-sm text-muted-foreground">
                                  Nilai: {studentResult.score}
                                </span>
                              )}
                            </div>
                            <Button className="w-full" asChild>
                              <Link href={`/daftar-ujian/${exam.id}/result`}>
                                <Eye className="h-4 w-4 mr-2" />
                                Lihat Hasil
                              </Link>
                            </Button>
                          </div>
                        ) : active ? (
                          <Button className="w-full" asChild>
                            <Link href={`/daftar-ujian/${exam.id}/take`}>
                              <Play className="h-4 w-4 mr-2" />
                              Mulai Ujian
                            </Link>
                          </Button>
                        ) : upcoming ? (
                          <div className="text-center py-4">
                            <p className="text-muted-foreground">
                              Ujian akan dimulai pada {formatDateTime(exam.startTime)}
                            </p>
                          </div>
                        ) : (
                          <div className="text-center py-4">
                            <p className="text-muted-foreground">
                              Ujian telah berakhir
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
