"use client";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
// import { useState } from "react";

// import { FormTambah } from "@/components/form/Materi/FormTambah"
import axios from "axios";
import { useEffect, useState } from "react";
import { ArrowLeftIcon } from "lucide-react";
import TableModule from "@/components/table/TableModule";
import { useSession } from "next-auth/react";
// import Materi from "@/components/card/Materi/Materi";

interface Materi {
  id: number;
  title: string;
  description: string;
  image: string;
}
interface Module {
  id: number;
  title: string;
  content: string;
}

export default function Page() {
  const [materi, setMateri] = useState<Materi[]>([]);
  const [module, setModule] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const params = useParams();
  const id = params.id;
  // console.log(id);
  const { data: session } = useSession();

  // Ambil role dari session
  const role = session?.user?.role || "guest";
  const router = useRouter()

  const fetchData = async () => {
    try {
      setLoading(true);
      const dataMateri = await axios.get("/api/materi");
      const dataModule = await axios.get("/api/module");
      setMateri(dataMateri.data);
      setModule(dataModule.data.filter((mod: any) => mod.materiId === Number(id)));
    } catch (error) {
      console.error("Gagal load materi:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);
  let title = `Daftar Materi > ${
    materi.find((j: { id: number }) => j.id === Number(id))?.title
  }`;
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
          <p className="text-sm text-muted-foreground">Memuat data materi...</p>
        </div>
      </div>
    );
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
                  <Link href={`/materi`}>
                    <Button variant="link" className="w-fit sm:w-auto">
                      <ArrowLeftIcon />
                      Kembali
                    </Button>
                  </Link>
                  <div className="font-semibold text-2xl">{title}</div>
                </div>
                <div className="w-full px-4 lg:px-6">
                  <div>
                    <Link href={`/materi/${id}/add`}>
                      <Button className="w-fit sm:w-auto">Tambah Module</Button>
                    </Link>
                    {/* <FormTambah dataMateri={materi} onLoad={fetchData}></FormTambah> */}
                  </div>
                </div>
                <div className="w-full px-4 lg:px-6">
                  {/* <Materi fetchMateri={fetchData} data={materi}></Materi> */}
                  <TableModule
                    data={module}
                    fetchData={fetchData}
                  ></TableModule>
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
                  <Link href={`/materi`}>
                    <Button variant="link" className="w-fit sm:w-auto">
                      <ArrowLeftIcon />
                      Kembali
                    </Button>
                  </Link>
                  <div className="font-semibold text-2xl">{title}</div>
                </div>
                <div className="w-full px-4 lg:px-6">
                  {/* <Materi fetchMateri={fetchData} data={materi}></Materi> */}
                  <TableModule
                    data={module}
                    fetchData={fetchData}
                  ></TableModule>
                </div>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }else{
    router.push("/signin")
  }
}
