"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { Plus, Trash2, Save } from "lucide-react"
import { toast } from "sonner"
import { Skeleton } from "@/components/ui/skeleton"
import { SkeletonForm } from "@/components/ui/skeleton-form"

interface Mapel {
  id: number
  mapel: string
}

interface Kelas {
  id: number
  kode_kelas: string
}

interface Question {
  type: 'multiple_choice' | 'essay'
  question: string
  options?: string[]
  correctAnswer?: string
  points: number
}

export default function CreateExamPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [mapels, setMapels] = useState<Mapel[]>([])
  const [kelases, setKelases] = useState<Kelas[]>([])

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    mapelId: '',
    kelasId: '',
    startTime: '',
    endTime: '',
    duration: '',
  })

  const [questions, setQuestions] = useState<Question[]>([
    {
      type: 'multiple_choice',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      points: 1
    }
  ])

  useEffect(() => {
    if (session?.user.role !== "guru") {
      router.push('/daftar-ujian')
      return
    }
    fetchData()
  }, [session])

  const fetchData = async () => {
    try {
      const [mapelsRes, kelasesRes] = await Promise.all([
        fetch('/api/mapel'),
        fetch('/api/kelas')
      ])

      if (mapelsRes.ok) {
        const mapelsData = await mapelsRes.json()
        setMapels(mapelsData)
      }

      if (kelasesRes.ok) {
        const kelasesData = await kelasesRes.json()
        setKelases(kelasesData)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
    }
  }

  const addQuestion = () => {
    setQuestions([...questions, {
      type: 'multiple_choice',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      points: 1
    }])
  }

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index))
    }
  }

  const updateQuestion = (index: number, field: keyof Question, value: any) => {
    const updatedQuestions = [...questions]
    updatedQuestions[index] = { ...updatedQuestions[index], [field]: value }
    setQuestions(updatedQuestions)
  }

  const updateQuestionOption = (questionIndex: number, optionIndex: number, value: string) => {
    const updatedQuestions = [...questions]
    if (updatedQuestions[questionIndex].options) {
      updatedQuestions[questionIndex].options![optionIndex] = value
      setQuestions(updatedQuestions)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title || !formData.mapelId || !formData.kelasId || !formData.startTime || !formData.endTime || !formData.duration) {
      toast.error('Mohon lengkapi semua field yang diperlukan')
      return
    }

    if (questions.some(q => !q.question)) {
      toast.error('Mohon lengkapi semua pertanyaan')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('/api/ujian', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          mapelId: parseInt(formData.mapelId),
          kelasId: parseInt(formData.kelasId),
          duration: parseInt(formData.duration),
          questions: questions.map(q => ({
            type: q.type,
            question: q.question,
            options: q.type === 'multiple_choice' ? q.options : undefined,
            correctAnswer: q.type === 'multiple_choice' ? q.correctAnswer : undefined,
            points: q.points
          }))
        }),
      })

      if (response.ok) {
        toast.success('Ujian berhasil dibuat')
        router.push('/daftar-ujian')
      } else {
        const error = await response.json()
        toast.error(error.error || 'Gagal membuat ujian')
      }
    } catch (error) {
      console.error('Error creating exam:', error)
      toast.error('Terjadi kesalahan saat membuat ujian')
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading" || !session || session.user.role !== "guru") {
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
              <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
                <div className="px-4 lg:px-6">
                  <Skeleton className="h-8 w-48 mb-4" />
                  <SkeletonForm />
                </div>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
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
              <div>
                <h1 className="text-2xl font-bold">Buat Ujian Baru</h1>
                <p className="text-muted-foreground">
                  Buat ujian dengan pertanyaan pilihan ganda dan esai
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Informasi Ujian</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Judul Ujian *</Label>
                        <Input
                          id="title"
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                          placeholder="Masukkan judul ujian"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="duration">Durasi (menit) *</Label>
                        <Input
                          id="duration"
                          type="number"
                          value={formData.duration}
                          onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                          placeholder="120"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Deskripsi</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        placeholder="Deskripsi ujian (opsional)"
                        rows={3}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Mata Pelajaran *</Label>
                        <Select value={formData.mapelId} onValueChange={(value) => setFormData({ ...formData, mapelId: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih mata pelajaran" />
                          </SelectTrigger>
                          <SelectContent>
                            {mapels.map((mapel) => (
                              <SelectItem key={mapel.id} value={mapel.id.toString()}>
                                {mapel.mapel}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Kelas *</Label>
                        <Select value={formData.kelasId} onValueChange={(value) => setFormData({ ...formData, kelasId: value })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Pilih kelas" />
                          </SelectTrigger>
                          <SelectContent>
                            {kelases.map((kelas) => (
                              <SelectItem key={kelas.id} value={kelas.id.toString()}>
                                {kelas.kode_kelas}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="startTime">Waktu Mulai *</Label>
                        <Input
                          id="startTime"
                          type="datetime-local"
                          value={formData.startTime}
                          onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="endTime">Waktu Selesai *</Label>
                        <Input
                          id="endTime"
                          type="datetime-local"
                          value={formData.endTime}
                          onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Pertanyaan</CardTitle>
                      <Button type="button" onClick={addQuestion} size="sm">
                        <Plus className="mr-2 h-4 w-4" />
                        Tambah Pertanyaan
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {questions.map((question, index) => (
                      <div key={index} className="border rounded-lg p-4 space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">Pertanyaan {index + 1}</h4>
                          {questions.length > 1 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeQuestion(index)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label>Tipe Pertanyaan</Label>
                            <Select
                              value={question.type}
                              onValueChange={(value: 'multiple_choice' | 'essay') => updateQuestion(index, 'type', value)}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="multiple_choice">Pilihan Ganda</SelectItem>
                                <SelectItem value="essay">Esai</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor={`points-${index}`}>Poin</Label>
                            <Input
                              id={`points-${index}`}
                              type="number"
                              value={question.points}
                              onChange={(e) => updateQuestion(index, 'points', parseInt(e.target.value) || 1)}
                              min="1"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor={`question-${index}`}>Pertanyaan *</Label>
                          <Textarea
                            id={`question-${index}`}
                            value={question.question}
                            onChange={(e) => updateQuestion(index, 'question', e.target.value)}
                            placeholder="Masukkan pertanyaan"
                            rows={3}
                            required
                          />
                        </div>

                        {question.type === 'multiple_choice' && (
                          <div className="space-y-4">
                            <Label>Opsi Jawaban</Label>
                            {question.options?.map((option, optionIndex) => (
                              <div key={optionIndex} className="flex items-center space-x-2">
                                <span className="w-8 text-sm font-medium">
                                  {String.fromCharCode(65 + optionIndex)}.
                                </span>
                                <Input
                                  value={option}
                                  onChange={(e) => updateQuestionOption(index, optionIndex, e.target.value)}
                                  placeholder={`Opsi ${String.fromCharCode(65 + optionIndex)}`}
                                />
                              </div>
                            ))}

                            <div className="space-y-2">
                              <Label>Jawaban Benar</Label>
                              <Select
                                value={question.correctAnswer}
                                onValueChange={(value) => updateQuestion(index, 'correctAnswer', value)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Pilih jawaban benar" />
                                </SelectTrigger>
                                <SelectContent>
                                  {question.options?.map((_, optionIndex) => (
                                    <SelectItem key={optionIndex} value={String.fromCharCode(65 + optionIndex)}>
                                      {String.fromCharCode(65 + optionIndex)}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <div className="flex justify-end space-x-4">
                  <Button type="button" variant="outline" onClick={() => router.back()}>
                    Batal
                  </Button>
                  <Button type="submit" disabled={loading}>
                    <Save className="mr-2 h-4 w-4" />
                    {loading ? 'Menyimpan...' : 'Simpan Ujian'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
