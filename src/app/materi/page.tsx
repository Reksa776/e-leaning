"use client";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

import { FormTambah } from "@/components/form/Materi/FormTambah";
import axios from "axios";
import { useEffect, useState } from "react";
import Materi from "@/components/card/Materi/Materi";
import { useSession } from "next-auth/react";
import { SkeletonMateriPage } from "@/components/ui/skeleton-materi";

interface Materi {
  id: number;
  title: string;
  description: string;
  image: string;
}
interface Kelas {
  id: number;
  kode_kelas: string;
  jurusan: string;
}

export default function Page() {
  const [materi, setMateri] = useState<Materi[]>([]);
  const [loading, setLoading] = useState(true);
  const [kelas, setKelas] = useState<Kelas[]>([]);
  const { data: session, status } = useSession();

  // Ambil role dari session
  const role = session?.user?.role || "guest";
  const userId = session?.user?.id;

  const fetchData = async () => {
    try {
      setLoading(true);
      const dataKelas = await axios.get("/api/kelas");
      setKelas(dataKelas.data);

      let materiUrl = "/api/materi";
      if (role === "siswa" && session?.user?.username) {
        try {
          const dataSiswa = await axios.get(`/api/siswa?nisn=${encodeURIComponent(session.user.username)}`);
          const siswa = dataSiswa.data;
          if (siswa && siswa.kelas) {
            materiUrl = `/api/materi?kelas=${encodeURIComponent(siswa.kelas)}`;
          }
        } catch (error) {
          console.error("Error fetching student data:", error);
        }
      }

      if (role === "guru" && userId) {
        materiUrl = `/api/materi?userId=${userId}`;
      }
      const dataMateri = await axios.get(materiUrl);
      setMateri(dataMateri.data);
    } catch (error) {
      console.error("Gagal load materi:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (status !== "loading") {
      fetchData();
    }
  }, [role, status]);

  if (status === "loading" || loading) {
    return <SkeletonMateriPage />;
  }

  if (role === "guru") {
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
                  <div className="font-semibold text-2xl">Daftar Materi</div>
                </div>
                <div className="w-full px-4 lg:px-6">
                  <div>
                    <FormTambah
                      dataMateri={materi}
                      onLoad={fetchData}
                      dataKelas={kelas}
                    ></FormTambah>
                  </div>
                </div>
                <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
                  <Materi fetchMateri={fetchData} dataKelas={kelas} data={materi}></Materi>
                </div>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  } else if (role === "siswa") {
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
                  <div className="font-semibold text-2xl">Daftar Materi</div>
                </div>
                <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
                  <Materi fetchMateri={fetchData} data={materi}></Materi>
                </div>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }
}
