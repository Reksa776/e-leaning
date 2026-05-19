"use client";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import axios from "axios";
import { useEffect, useState } from "react";
import Ujian from "@/components/card/Ujian/Ujian";
import { useSession } from "next-auth/react";
import { FormTambahUjian } from "@/components/form/Ujian/FormTambah";
import { SkeletonUjianPage } from "@/components/ui/skeleton-ujian";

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

export default function Page() {
  const [ujian, setUjian] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const { data: session } = useSession();

  // Ambil role dari session
  const role = session?.user?.role || "guest";

  const fetchData = async () => {
    try {
      setLoading(true);
      const dataUjian = await axios.get("/api/ujian");
      setUjian(dataUjian.data);
    } catch (error) {
      console.error("Gagal load ujian:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session) {
      fetchData();
    }
  }, [session]);

  if (loading) {
    return <SkeletonUjianPage />;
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
                  <div className="font-semibold text-2xl">Daftar Ujian</div>
                </div>
                <div className="w-full px-4 lg:px-6">
                  <div className="flex justify-end mb-4">
                    <FormTambahUjian onLoad={fetchData} />
                  </div>
                </div>
                <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
                  <Ujian fetchUjian={fetchData} data={ujian}></Ujian>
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
                  <div className="font-semibold text-2xl">Daftar Ujian</div>
                </div>
                <div className="*:data-[slot=card]:from-primary/5 *:data-[slot=card]:to-card dark:*:data-[slot=card]:bg-card grid grid-cols-1 gap-4 px-4 *:data-[slot=card]:bg-gradient-to-t *:data-[slot=card]:shadow-xs lg:px-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-4">
                  <Ujian fetchUjian={fetchData} data={ujian}></Ujian>
                </div>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  return null;
}
