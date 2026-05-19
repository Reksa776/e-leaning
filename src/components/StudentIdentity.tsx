"use client";
import { useEffect, useState } from "react";
import axios from "axios";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useSession } from "next-auth/react";

interface Siswa {
  id: number;
  nisn: string;
  nama_lengkap: string;
  jenis_kelamin: string;
  kelas: string;
  alamat: string;
}

interface Stats {
  totalAccessedMaterials: number;
}

export default function StudentIdentity() {
  const { data: session } = useSession();
  const [siswa, setSiswa] = useState<Siswa | null>(null);
  const [stats, setStats] = useState<Stats>({ totalAccessedMaterials: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentData = async () => {
      if (!session?.user?.username) return;
      try {
        setLoading(true);
        // Fetch siswa data based on the logged-in user's username (which is nisn)
        const siswaResponse = await axios.get(`/api/siswa?nisn=${encodeURIComponent(session.user.username)}`);
        const currentSiswa = siswaResponse.data;
        setSiswa(currentSiswa);

        if (currentSiswa) {
          // Calculate total accessed materials (materials available for the student's class)
          const materiResponse = await axios.get("/api/materi");
          const allMaterials = materiResponse.data;
          const accessibleMaterials = allMaterials.filter((materi: any) =>
            materi.kelas && materi.kelas.includes(currentSiswa.kelas)
          );
          const totalAccessedMaterials = accessibleMaterials.length;

          setStats({ totalAccessedMaterials });
        }
      } catch (error) {
        console.error("Error fetching student data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (session?.user) {
      fetchStudentData();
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

  if (!siswa) {
    return (
      <Card>
        <CardContent className="p-6">
          <p>Data siswa tidak ditemukan.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Identitas Siswa
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h3 className="font-semibold text-lg">{siswa.nama_lengkap}</h3>
            <p className="text-sm text-muted-foreground">NISN: {siswa.nisn}</p>
          </div>
          <div>
            <p className="text-sm">
              <span className="font-medium">Role:</span> Siswa
            </p>
            <p className="text-sm">
              <span className="font-medium">Jenis Kelamin:</span> {siswa.jenis_kelamin}
            </p>
          </div>
        </div>

        <div>
          <p className="text-sm mb-2">
            <span className="font-medium">Kelas:</span> {siswa.kelas}
          </p>
          <p className="text-sm">
            <span className="font-medium">Alamat:</span> {siswa.alamat}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{stats.totalAccessedMaterials}</div>
            <div className="text-sm text-muted-foreground">Materi Tersedia</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{siswa.kelas}</div>
            <div className="text-sm text-muted-foreground">Kelas Aktif</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
