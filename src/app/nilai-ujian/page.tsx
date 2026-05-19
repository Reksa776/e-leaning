"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { FileText, Users, TrendingUp, Calendar } from "lucide-react"
import Link from "next/link"
import { SkeletonNilaiUjian } from "@/components/ui/skeleton-nilai-ujian"

interface ExamResult {
  completedAt(completedAt: any): import("react").ReactNode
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
}

interface ExamSummary {
  examId: number
  title: string
  mapel: string
  kelas: string
  guru: string
  score: number | null
  maxScore: number | null
  grade: string | null
  status: string
  completedAt: string | null
}

interface SummaryStats {
  totalResults: number
  completedResults: number
  gradedResults: number
  totalScore: string
  averageScore: string
  averageGrade: string
}

export default function ExamResultsPage() {
  const { data: session, status } = useSession()
  const [results, setResults] = useState<ExamResult[]>([])
  const [filteredResults, setFilteredResults] = useState<ExamResult[]>([])
  const [summary, setSummary] = useState<SummaryStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [filterSubject, setFilterSubject] = useState<string>("all")
  const [filterClass, setFilterClass] = useState<string>("all")

  useEffect(() => {
    if (session?.user.role === "guru") {
      fetchTeacherResults()
    } else if (session?.user.role === "siswa") {
      fetchStudentResults()
    } else if (session) {
      // If session is loaded but user is not guru or siswa, stop loading
      setLoading(false)
    }
  }, [session])

  useEffect(() => {
    filterResults()
  }, [results, filterStatus, filterSubject, filterClass])

  const fetchTeacherResults = async () => {
    try {
      const response = await fetch('/api/guru/results')
      if (response.ok) {
        const data = await response.json()
        setResults(data.results)
        setSummary(data.summary)
      }
    } catch (error) {
      console.error('Error fetching results:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchStudentResults = async () => {
    try {
      const response = await fetch('/api/siswa/results')
      if (response.ok) {
        const data = await response.json()
        setResults(data.results)
        setSummary(data.summary)
      }
    } catch (error) {
      console.error('Error fetching results:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterResults = () => {
    let filtered = results

    if (filterStatus !== "all") {
      filtered = filtered.filter(result => result.status === filterStatus)
    }

    if (filterSubject !== "all") {
      filtered = filtered.filter(result => result.exam.mapel.mapel === filterSubject)
    }

    if (filterClass !== "all") {
      filtered = filtered.filter(result => result.siswa.kelas === filterClass)
    }

    setFilteredResults(filtered)
  }

  const getUniqueSubjects = () => {
    const subjects = results.map(result => result.exam.mapel.mapel)
    return [...new Set(subjects)]
  }

  const getUniqueClasses = () => {
    const classes = results.map(result => result.siswa.kelas)
    return [...new Set(classes)]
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

  const getSummaryStats = (): SummaryStats => {
    if (summary) {
      return summary
    }
    // Fallback if summary not loaded yet
    return {
      totalResults: 0,
      completedResults: 0,
      gradedResults: 0,
      totalScore: "0",
      averageScore: "0",
      averageGrade: '-'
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
          <SkeletonNilaiUjian />
        </SidebarInset>
      </SidebarProvider>
    )
  }

  if (!session) {
    return <div>Please sign in</div>
  }

  if (session.user.role !== "guru" && session.user.role !== "siswa") {
    return <div>This page is only for teachers and students</div>
  }

  const stats = getSummaryStats()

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
              <div>
                <h1 className="text-2xl font-bold">
                  {session.user.role === "guru" ? "Nilai Ujian Siswa" : "Hasil Ujian Saya"}
                </h1>
                <p className="text-muted-foreground">
                  {session.user.role === "guru"
                    ? "Lihat hasil dan nilai ujian siswa yang telah mengikuti ujian Anda"
                    : "Lihat hasil dan nilai ujian yang telah Anda ikuti"
                  }
                </p>
              </div>

              {/* Summary Stats */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-6">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Hasil</CardTitle>
                    <FileText className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.totalResults}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Selesai</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.completedResults}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Dinilai</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.gradedResults}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Nilai</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.totalScore}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Rata-rata Nilai</CardTitle>
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.averageScore}</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Grade Terbanyak</CardTitle>
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stats.averageGrade}</div>
                  </CardContent>
                </Card>
              </div>

              {/* Filters - Only show for teachers */}
              {session.user.role === "guru" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Filter</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex gap-4 flex-wrap">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Status</label>
                        <Select value={filterStatus} onValueChange={setFilterStatus}>
                          <SelectTrigger className="w-48">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Semua Status</SelectItem>
                            <SelectItem value="completed">Selesai</SelectItem>
                            <SelectItem value="in_progress">Sedang Dikerjakan</SelectItem>
                            <SelectItem value="graded">Dinilai</SelectItem>
                            <SelectItem value="not_started">Belum Dikerjakan</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Mata Pelajaran</label>
                        <Select value={filterSubject} onValueChange={setFilterSubject}>
                          <SelectTrigger className="w-48">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Semua Mata Pelajaran</SelectItem>
                            {getUniqueSubjects().map(subject => (
                              <SelectItem key={subject} value={subject}>
                                {subject}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Kelas</label>
                        <Select value={filterClass} onValueChange={setFilterClass}>
                          <SelectTrigger className="w-48">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">Semua Kelas</SelectItem>
                            {getUniqueClasses().map(className => (
                              <SelectItem key={className} value={className}>
                                {className}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Results Table */}
              <Card>
                <CardHeader>
                  <CardTitle>Hasil Ujian</CardTitle>
                </CardHeader>
                <CardContent>
                  {filteredResults.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      {results.length === 0 ? "Belum ada ujian yang dikerjakan" : "Tidak ada hasil yang sesuai dengan filter"}
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          {session.user.role === "guru" && <TableHead>NISN</TableHead>}
                          {session.user.role === "guru" && <TableHead>Nama Siswa</TableHead>}
                          <TableHead>Mata Pelajaran</TableHead>
                          <TableHead>Judul Ujian</TableHead>
                          <TableHead>Kelas</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Nilai</TableHead>
                          <TableHead>Grade</TableHead>
                          <TableHead>Waktu Selesai</TableHead>
                          <TableHead>Aksi</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredResults.map((result) => (
                          <TableRow key={result.id}>
                            {session.user.role === "guru" && <TableCell>{result.siswa.nisn}</TableCell>}
                            {session.user.role === "guru" && <TableCell>{result.siswa.nama_lengkap}</TableCell>}
                            <TableCell>{result.exam.mapel.mapel}</TableCell>
                            <TableCell>{result.exam.title}</TableCell>
                            <TableCell>{result.siswa.kelas}</TableCell>
                            <TableCell>{getStatusBadge(result.status)}</TableCell>
                            <TableCell>
                              {result.status === 'graded' && result.score !== null
                                ? `${result.score}/${result.maxScore || 0}`
                                : result.status === 'completed'
                                ? 'Menunggu Penilaian'
                                : '-'
                              }
                            </TableCell>
                            <TableCell>
                              {result.status === 'graded' && result.grade
                                ? result.grade
                                : result.status === 'completed'
                                ? 'Menunggu Penilaian'
                                : '-'
                              }
                            </TableCell>
                            <TableCell>{formatDateTime(result.submittedAt)}</TableCell>
                            <TableCell>
                              <Button variant="outline" size="sm" asChild>
                                <Link href={session.user.role === "guru"
                                  ? `/daftar-ujian/${result.examId}/result?siswaId=${result.siswaId}`
                                  : `/daftar-ujian/${result.examId}/result`}>
                                  Lihat Detail
                                </Link>
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
