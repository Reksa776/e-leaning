"use client"

import { useState, useEffect, useCallback } from "react"
import { useSession } from "next-auth/react"
import { useParams, useRouter } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import {
  Clock,
  Send,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  Timer
} from "lucide-react"
import { SkeletonExamTake } from "@/components/ui/skeleton-exam-take"
import { toast } from "sonner"

interface Question {
  id: number
  type: "multiple_choice" | "essay"
  question: string
  options: string[] | null
  correctAnswer: string | null
  points: number
}

interface Exam {
  id: number
  title: string
  description: string | null
  mapel: {
    mapel: string
  }
  guru: {
    nama_lengkap: string
  }
  duration: number
  startTime: string
  endTime: string
  questions: Question[]
}

interface Answer {
  questionId: number
  answer: string
}

function normalizeOptions(options: any): string[] {
  if (!options) return []

  if (Array.isArray(options)) return options

  try {
    return JSON.parse(options)
  } catch {
    return []
  }
}

export default function ExamTakePage() {
  const { data: session, status } = useSession()
  const params = useParams()
  const router = useRouter()
  const [exam, setExam] = useState<Exam | null>(null)
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState<number>(0)
  const [examStarted, setExamStarted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const examId = params.id as string

  // Timer effect
  useEffect(() => {
    if (!exam || !examStarted || timeLeft <= 0) return

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          // Auto-submit when time runs out
          handleSubmitExam()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [exam, examStarted, timeLeft])

  // Fetch exam data
  const fetchExam = useCallback(async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/ujian/${examId}`)
      if (response.ok) {
        const examData = await response.json()
        setExam(examData)

        // Calculate time left based on exam duration and start time
        const now = new Date()
        const startTime = new Date(examData.startedAt || examData.startTime)
        const durationMs = examData.duration * 60 * 1000 // duration in minutes
        const elapsedMs = now.getTime() - startTime.getTime()
        const remainingMs = Math.max(0, durationMs - elapsedMs)
        setTimeLeft(Math.floor(remainingMs / 1000))

        setExamStarted(true)
      } else {
        const error = await response.json()
        setError(error.error || "Failed to fetch exam")
      }
    } catch (error) {
      console.error('Error fetching exam:', error)
      setError("Network error occurred")
    } finally {
      setLoading(false)
    }
  }, [examId])

  // Start exam
  const startExam = useCallback(async () => {
    try {
      const response = await fetch(`/api/ujian/${examId}/start`, {
        method: 'POST'
      })

      if (response.ok) {
        await fetchExam()
      } else {
        const error = await response.json()
        setError(error.error || "Failed to start exam")
        setLoading(false)
      }
    } catch (error) {
      console.error('Error starting exam:', error)
      setError("Network error occurred")
      setLoading(false)
    }
  }, [examId, fetchExam])

  // Submit answer for current question
  const submitAnswer = useCallback(async (questionId: number, answer: string) => {
    try {
      const response = await fetch(`/api/ujian/${examId}/submit-answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          questionId,
          answer
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        toast.error(error.error || "Failed to submit answer")
      }
    } catch (error) {
      console.error('Error submitting answer:', error)
      toast.error("Network error occurred")
    }
  }, [examId])

  // Handle answer change
  const handleAnswerChange = (questionId: number, answer: string) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: answer
    }))

    // Auto-submit answer when changed
    submitAnswer(questionId, answer)
  }

  // Navigate to question
  const goToQuestion = (index: number) => {
    if (index >= 0 && index < exam!.questions.length) {
      setCurrentQuestionIndex(index)
    }
  }

  // Submit exam
  const handleSubmitExam = async () => {
    if (submitting) return

    setSubmitting(true)
    try {
      const response = await fetch(`/api/ujian/${examId}/submit-answer`, {
        method: 'PUT'
      })

      if (response.ok) {
        toast.success("Ujian berhasil disubmit!")
        router.push(`/daftar-ujian/${examId}/result`)
      } else {
        const error = await response.json()
        toast.error(error.error || "Failed to submit exam")
        setSubmitting(false)
      }
    } catch (error) {
      console.error('Error submitting exam:', error)
      toast.error("Network error occurred")
      setSubmitting(false)
    }
  }

  // Format time
  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  // Get question status
  const getQuestionStatus = (questionId: number) => {
    return answers[questionId] ? 'answered' : 'unanswered'
  }

  useEffect(() => {
    if (session && examId) {
      startExam()
    }
  }, [session, examId, startExam])

  if (status === "loading" || loading) {
    return <SkeletonExamTake />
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
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <p className="text-red-500 mb-4">{error}</p>
              <Button onClick={() => window.location.reload()}>Coba Lagi</Button>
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

  const currentQuestion = exam.questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / exam.questions.length) * 100
  const answeredCount = Object.keys(answers).length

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
                <div>
                  <h1 className="text-2xl font-bold">{exam.title}</h1>
                  <p className="text-muted-foreground">
                    {exam.mapel.mapel} - {exam.guru.nama_lengkap}
                  </p>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Timer className="h-5 w-5" />
                    <span className={`font-mono text-lg ${timeLeft < 300 ? 'text-red-500' : ''}`}>
                      {formatTime(timeLeft)}
                    </span>
                  </div>
                  <Button
                    onClick={handleSubmitExam}
                    disabled={submitting}
                    variant="outline"
                  >
                    {submitting ? (
                      <>
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent mr-2"></div>
                        Mengirim...
                      </>
                    ) : (
                      <>
                        <Send className="h-4 w-4 mr-2" />
                        Selesai Ujian
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Progress */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Pertanyaan {currentQuestionIndex + 1} dari {exam.questions.length}</span>
                  <span>{answeredCount} dijawab</span>
                </div>
                <Progress value={progress} className="w-full" />
              </div>

              {/* Question Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Pertanyaan {currentQuestionIndex + 1}</span>
                    <Badge variant="secondary">{currentQuestion.points} poin</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="prose max-w-none">
                    <div dangerouslySetInnerHTML={{ __html: currentQuestion.question }} />
                  </div>

                  {currentQuestion.type === "multiple_choice" && currentQuestion.options ? (
                    <RadioGroup
                      value={answers[currentQuestion.id] || ""}
                      onValueChange={(value) => handleAnswerChange(currentQuestion.id, value)}
                    >
                      {normalizeOptions(currentQuestion.options).map((option, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <RadioGroupItem value={option} id={`option-${index}`} />
                          <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                            {option}
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>
                  ) : (
                    <Textarea
                      placeholder="Ketik jawaban Anda di sini..."
                      value={answers[currentQuestion.id] || ""}
                      onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                      rows={6}
                    />
                  )}
                </CardContent>
              </Card>

              {/* Navigation */}
              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => goToQuestion(currentQuestionIndex - 1)}
                  disabled={currentQuestionIndex === 0}
                >
                  <ChevronLeft className="h-4 w-4 mr-2" />
                  Sebelumnya
                </Button>
                <Button
                  variant="outline"
                  onClick={() => goToQuestion(currentQuestionIndex + 1)}
                  disabled={currentQuestionIndex === exam.questions.length - 1}
                >
                  Selanjutnya
                  <ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>

              {/* Question Navigation */}
              <Card>
                <CardHeader>
                  <CardTitle>Navigasi Pertanyaan</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
                    {exam.questions.map((question, index) => (
                      <Button
                        key={question.id}
                        variant={index === currentQuestionIndex ? "default" : "outline"}
                        size="sm"
                        onClick={() => goToQuestion(index)}
                        className={`relative ${getQuestionStatus(question.id) === 'answered'
                            ? 'bg-green-100 border-green-300 text-green-800 hover:bg-green-200'
                            : ''
                          }`}
                      >
                        {index + 1}
                        {getQuestionStatus(question.id) === 'answered' && (
                          <CheckCircle className="h-3 w-3 absolute -top-1 -right-1 text-green-600" />
                        )}
                      </Button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
