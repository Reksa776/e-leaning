"use client";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState, useEffect } from "react";
import axios from "axios";
import { Plus, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";

interface Mapel {
  id: number;
  mapel: string;
}

interface Kelas {
  id: number;
  kode_kelas: string;
  jurusan: string;
}

interface Question {
  type: 'multiple_choice' | 'essay';
  question: string;
  options?: string[];
  correctAnswer?: string;
  points: number;
}

interface ExamData {
  id: number;
  title: string;
  description: string;
  mapelId: number;
  kelas: string[];
  startTime: string;
  endTime: string;
  duration: number;
  questions: Question[];
}
function normalizeOptions(options: any): string[] {
  if (!options) return ['', '', '', ''];

  // kalau sudah array
  if (Array.isArray(options)) return options;

  // kalau string JSON
  try {
    const parsed = JSON.parse(options);
    if (Array.isArray(parsed)) return parsed;
  } catch (e) { }

  // fallback
  return ['', '', '', ''];
}

export function FormEdit({ onLoad, data }: { onLoad: () => void; data: ExamData }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mapels, setMapels] = useState<Mapel[]>([]);
  const [kelases, setKelases] = useState<Kelas[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    mapelId: '',
    startTime: '',
    endTime: '',
    duration: '',
  });

  const [selectedKelas, setSelectedKelas] = useState<string[]>([]);
  const [currentValue, setCurrentValue] = useState('');

  const [questions, setQuestions] = useState<Question[]>([
    {
      type: 'multiple_choice',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      points: 1
    }
  ]);

  useEffect(() => {
    if (open) {
      fetchData();
      loadExamData();
    }
  }, [open]);

  const fetchData = async () => {
    try {
      const [mapelsRes, kelasesRes] = await Promise.all([
        axios.get('/api/mapel'),
        axios.get('/api/kelas')
      ]);

      setMapels(mapelsRes.data);
      setKelases(kelasesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Gagal memuat data');
    }
  };
  const toLocalInput = (dateString: string) => {
    const date = new Date(dateString);

    const offset = date.getTimezoneOffset() * 60000;
    const local = new Date(date.getTime() - offset);

    return local.toISOString().slice(0, 16);
  };

  const loadExamData = () => {
    setFormData({
      title: data.title,
      description: data.description || '',
      mapelId: data.mapelId.toString(),
      startTime: toLocalInput(data.startTime),
      endTime: toLocalInput(data.endTime),
      duration: data.duration.toString(),
    });
    setSelectedKelas(data.kelas || []);
    setQuestions(data.questions.map(q => ({
      type: q.type as 'multiple_choice' | 'essay',
      question: q.question,
      options: q.type === 'multiple_choice'
        ? normalizeOptions(q.options)
        : undefined,
      correctAnswer: q.correctAnswer || '',
      points: q.points
    })));
  };

  const addQuestion = () => {
    setQuestions([...questions, {
      type: 'multiple_choice',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: '',
      points: 1
    }]);
  };

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const updateQuestion = (index: number, field: keyof Question, value: any) => {
    const updatedQuestions = [...questions];
    updatedQuestions[index] = { ...updatedQuestions[index], [field]: value };
    setQuestions(updatedQuestions);
  };

  const updateQuestionOption = (questionIndex: number, optionIndex: number, value: string) => {
    const updatedQuestions = [...questions];
    if (updatedQuestions[questionIndex].options) {
      updatedQuestions[questionIndex].options![optionIndex] = value;
      setQuestions(updatedQuestions);
    }
  };

  const removeKelas = (kode: string) => {
    setSelectedKelas(selectedKelas.filter(k => k !== kode));
  };

  const handleSelectChange = (value: string) => {
    if (value && !selectedKelas.includes(value)) {
      setSelectedKelas([...selectedKelas, value]);
    }
    setCurrentValue('');
  };

  const availableKelas = kelases.filter(kelas => !selectedKelas.includes(kelas.kode_kelas));

  const resetForm = () => {
    loadExamData();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title || !formData.mapelId || selectedKelas.length === 0 || !formData.startTime || !formData.endTime || !formData.duration) {
      toast.error('Mohon lengkapi semua field yang diperlukan');
      return;
    }

    if (questions.some(q => !q.question)) {
      toast.error('Mohon lengkapi semua pertanyaan');
      return;
    }

    setLoading(true);

    try {
      await axios.put(`/api/ujian/${data.id}`, {
        ...formData,
        mapelId: parseInt(formData.mapelId),
        kelas: selectedKelas,
        duration: parseInt(formData.duration),
        questions: questions.map(q => ({
          type: q.type,
          question: q.question,
          options: q.type === 'multiple_choice' ? q.options : undefined,
          correctAnswer: q.type === 'multiple_choice' ? q.correctAnswer : undefined,
          points: q.points
        }))
      });

      toast.success('Ujian berhasil diperbarui');
      resetForm();
      onLoad();
      setOpen(false);
    } catch (error: any) {
      console.error('Error updating exam:', error);
      toast.error(error.response?.data?.error || 'Gagal memperbarui ujian');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">
          <Edit className="mr-2 h-4 w-4" />
          Edit
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Edit Ujian</DialogTitle>
            <DialogDescription>
              Edit ujian dengan pertanyaan pilihan ganda dan esai
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4">
            {/* Informasi Ujian */}
            <div className="space-y-4">
              <h4 className="font-medium">Informasi Ujian</h4>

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
                  rows={2}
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
                <div className="grid col-span-1 gap-2">
                  <Label htmlFor="kelas">Kelas</Label>
                  <div className="border rounded-lg p-2 space-y-2">
                    {selectedKelas.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {selectedKelas.map((kode) => (
                          <div
                            key={kode}
                            className="flex items-center gap-2 bg-popover px-3 py-1 rounded-full text-sm"
                          >
                            <span className="font-medium">{kode}</span>
                            <button
                              type="button"
                              onClick={() => removeKelas(kode)}
                              className="text-gray-500 hover:text-red-500"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    <Select value={currentValue} onValueChange={handleSelectChange}>
                      <SelectTrigger className="w-full border h-10">
                        <SelectValue placeholder="Pilih kelas..." />
                      </SelectTrigger>
                      <SelectContent>
                        {availableKelas.length > 0 ? (
                          availableKelas.map((kelas: any) => (
                            <SelectItem key={kelas.id} value={kelas.kode_kelas}>
                              <div className="flex flex-col">
                                <span className="font-semibold">
                                  {kelas.kode_kelas}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {kelas.jurusan}
                                </span>
                              </div>
                            </SelectItem>
                          ))
                        ) : (
                          <div className="px-2 py-6 text-center text-sm text-gray-500">
                            Semua kelas sudah dipilih
                          </div>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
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
            </div>

            {/* Pertanyaan */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Pertanyaan</h4>
                <Button type="button" onClick={addQuestion} size="sm" variant="outline">
                  <Plus className="mr-2 h-4 w-4" />
                  Tambah Pertanyaan
                </Button>
              </div>

              <div className="space-y-4 max-h-60 overflow-y-auto">
                {questions.map((question, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <h5 className="font-medium">Pertanyaan {index + 1}</h5>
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
                        rows={2}
                        required
                      />
                    </div>

                    {question.type === 'multiple_choice' && (
                      <div className="space-y-3">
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
              </div>
            </div>
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" type="button">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Update Ujian'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
