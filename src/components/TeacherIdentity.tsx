"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSession } from "next-auth/react";

interface Guru {
  id: number;
  nip: string;
  nama_lengkap: string;
  jabatan: string;
  wali_kelas: string;
  kelas_yang_diajarkan: any;
  mapel: string;
}

interface Stats {
  totalStudents: number;
  totalMaterials: number;
}

export default function TeacherIdentity() {
  const { data: session } = useSession();
  const [guru, setGuru] = useState<Guru | null>(null);
  const [stats, setStats] = useState<Stats>({ totalStudents: 0, totalMaterials: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTeacherData = async () => {
      try {
        setLoading(true);
        // Assuming the session has user.id that corresponds to guru.id or we need to map it
        // For now, we'll fetch all gurus and find the one matching the session user
        const guruResponse = await axios.get("/api/guru");
        const gurus = guruResponse.data;
        // This is a placeholder - in real implementation, you'd need to map user.id to guru.id
        // For demo purposes, we'll take the first guru
        const currentGuru = gurus[0]; // Replace with proper mapping
        setGuru(currentGuru);

        if (currentGuru) {
          // Calculate total students based on classes taught
          const siswaResponse = await axios.get("/api/siswa");
          const allStudents = siswaResponse.data;
          const studentsInClasses = allStudents.filter((student: any) =>
            currentGuru.kelas_yang_diajarkan.includes(student.kelas)
          );
          const totalStudents = studentsInClasses.length;

          // Calculate total materials
          const materiResponse = await axios.get("/api/materi");
          const allMaterials = materiResponse.data;
          const totalMaterials = allMaterials.length;

          setStats({ totalStudents, totalMaterials });
        }
      } catch (error) {
        console.error("Error fetching teacher data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (session?.user) {
      fetchTeacherData();
    }
  }, [session]);

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-2/3"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!guru) {
    return (
      <Card>
        <CardContent className="p-6">
          <p>Data guru tidak ditemukan.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Identitas Guru
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold text-lg">{guru.nama_lengkap}</h3>
            <p className="text-sm text-muted-foreground">NIP: {guru.nip}</p>
          </div>
          <div>
            <p className="text-sm">
              <span className="font-medium">Jabatan:</span> {guru.jabatan}
            </p>
            <p className="text-sm">
              <span className="font-medium">Wali Kelas:</span> {guru.wali_kelas}
            </p>
          </div>
        </div>

        <div>
          <p className="text-sm mb-2">
            <span className="font-medium">Mata Pelajaran:</span> {guru.mapel}
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="font-medium text-sm">Kelas yang Diajarkan:</span>
            {Array.isArray(guru.kelas_yang_diajarkan) ? (
              guru.kelas_yang_diajarkan.map((kelas: string, index: number) => (
                <Badge key={index} variant="secondary">
                  {kelas}
                </Badge>
              ))
            ) : (
              <Badge variant="secondary">{guru.kelas_yang_diajarkan}</Badge>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.totalStudents}</div>
            <div className="text-sm text-muted-foreground">Jumlah Murid</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{stats.totalMaterials}</div>
            <div className="text-sm text-muted-foreground">Jumlah Materi</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
