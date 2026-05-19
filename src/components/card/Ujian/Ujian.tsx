import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ReactElement,
  JSXElementConstructor,
  ReactNode,
  ReactPortal,
  Key,
} from "react";
import axios from "axios";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Calendar, Clock, BookOpen, User } from "lucide-react";
import { FormEdit } from "@/components/form/Ujian/FormEdit";

interface Exam {
  id: number;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  duration: number;

  mapelId: number;       // tambahkan
  questions: any[];    // tambahkan

  mapel: {
    mapel: string;
  };

  kelas: string[];

  guru: {
    nama_lengkap: string;
  };

  results?: any[];
}

interface UjianProps {
  data: Exam[];
  fetchUjian: () => void;
}

export default function Ujian({ data, fetchUjian }: UjianProps) {
  const { data: session } = useSession();
  const parseDate = (dateString: string) => {
    // paksa jadi local time
    return new Date(dateString.replace(' ', 'T'));
  };

  // Ambil role dari session
  const role = session?.user?.role || "guest";

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus Ujian ini?")) return;
    try {
      await axios.delete(`/api/ujian/${id}`);
      alert("Ujian berhasil dihapus ✅");
      fetchUjian(); // reload data setelah delete
    } catch (err) {
      alert("Gagal menghapus Ujian ❌");
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('id-ID', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isExamActive = (startTime: string, endTime: string) => {
    console.log("NOW:", new Date());
    console.log("START:", new Date(startTime));
    console.log("END:", new Date(endTime));
    const now = new Date();
    const start = parseDate(startTime);
    const end = parseDate(endTime);

    return now >= start && now <= end;
  };

  const hasStudentTakenExam = (results?: any[]) => {
    return results && results.length > 0;
  };

  if (role === "guru") {
    return (
      <>
        {data.map((exam) => (
          <Card key={exam.id}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <CardTitle className="text-lg">{exam.title}</CardTitle>
                  <CardDescription>{exam.description}</CardDescription>
                </div>
                <Badge variant={isExamActive(exam.startTime, exam.endTime) ? "default" : "secondary"}>
                  {isExamActive(exam.startTime, exam.endTime) ? "Aktif" : "Tidak Aktif"}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <BookOpen className="h-4 w-4" />
                  {exam.mapel.mapel}
                </div>
                <div className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  {Array.isArray(exam.kelas) ? exam.kelas.join(', ') : exam.kelas || 'N/A'}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {exam.duration} menit
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex items-center gap-1 text-sm">
                  <Calendar className="h-4 w-4" />
                  <span>Mulai: {formatDateTime(exam.startTime)}</span>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  <Calendar className="h-4 w-4" />
                  <span>Selesai: {formatDateTime(exam.endTime)}</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-start flex-wrap gap-2">
              <Link href={`/daftar-ujian/${exam.id}`}>
                <Button className="w-fit">Lihat Detail</Button>
              </Link>
              <Link href={`/daftar-ujian/${exam.id}/result`}>
                <Button variant="outline" className="w-fit">Lihat Hasil</Button>
              </Link>
              <FormEdit onLoad={fetchUjian} data={exam} />
              <Button
                variant="destructive"
                className="w-fit"
                onClick={() => handleDelete(exam.id)}
              >
                Hapus
              </Button>
            </CardFooter>
          </Card>
        ))}
      </>
    );
  } else if (role === "siswa") {
    return (
      <>
        {data.map((exam) => {
          const taken = hasStudentTakenExam(exam.results);
          const active = isExamActive(exam.startTime, exam.endTime);

          return (
            <Card key={exam.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-lg">{exam.title}</CardTitle>
                    <CardDescription>{exam.description}</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Badge variant={active ? "default" : "secondary"}>
                      {active ? "Aktif" : "Tidak Aktif"}
                    </Badge>
                    {taken && (
                      <Badge variant="outline">Sudah Dikerjakan</Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <BookOpen className="h-4 w-4" />
                    {exam.mapel.mapel}
                  </div>
                  <div className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    {exam.guru.nama_lengkap}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {exam.duration} menit
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-1 text-sm">
                    <Calendar className="h-4 w-4" />
                    <span>Mulai: {formatDateTime(exam.startTime)}</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <Calendar className="h-4 w-4" />
                    <span>Selesai: {formatDateTime(exam.endTime)}</span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex justify-start flex-wrap gap-2">
                {taken ? (
                  <>
                    <div className="text-sm font-medium text-green-600 mr-4">
                      Nilai: {exam.results?.[0]?.score || 'Belum dinilai'}
                    </div>
                    <Link href={`/daftar-ujian/${exam.id}/result`}>
                      <Button variant="outline" className="w-fit">Lihat Hasil</Button>
                    </Link>
                  </>
                ) : new Date() > parseDate(exam.endTime) ? (
                  <div className="text-sm font-medium text-red-600">
                    Ujian sudah berakhir
                  </div>
                ) : active ? (
                  <Link href={`/daftar-ujian/${exam.id}/take`}>
                    <Button className="w-fit">Kerjakan Ujian</Button>
                  </Link>
                ) : (
                  <div className="text-sm font-medium text-orange-600">
                    Ujian belum dikerjakan
                  </div>
                )}
              </CardFooter>
            </Card>
          );
        })}
      </>
    );
  }

  return null;
}
