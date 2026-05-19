"use client";
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { FormTambah } from "@/components/form/Kelas/FormTambah"
import axios from "axios"
import { useEffect, useState } from "react"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import TableDataKelas from "@/components/table/TableDataKelas";
interface Kelas {
  id: number;
  kode_kelas: string;
  jurusanId: number;
}
interface Guru {
  id: number;
  nama_lengkap: string;
}
interface Jurusan {
  id: number;
  jurusan: string;
}

export default function Page() {
  const [kelas, setKelas] = useState<Kelas[]>([]);
  const [guru, setGuru] = useState<Guru[]>([]);
  const [jurusan, setJurusan] = useState<Jurusan[]>([]);

  const fetchData = async () => {
    const dataKelas = await axios.get("/api/kelas");
    setKelas(dataKelas.data);
    const dataGuru = await axios.get("/api/guru");
    setGuru(dataGuru.data);
    const dataJurusan = await axios.get("/api/jurusan");
    setJurusan(dataJurusan.data);
    
  };

  useEffect(() => {
    fetchData();
  }, []);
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
                <div className="font-semibold text-2xl">Data Kelas</div>
              </div>
              <div className="w-full px-4 lg:px-6">
                <div>
                  <FormTambah dataJurusan={jurusan} dataGuru={guru} onLoad={fetchData}></FormTambah>
                </div>
              </div>
              <Tabs
                defaultValue="outline"
                className="w-full flex-col justify-start gap-6"
              >
                <TabsContent
                  value="outline"
                  className="relative flex flex-col gap-4 overflow-auto px-4 lg:px-6"
                >
                  <div className="overflow-hidden rounded-lg border">
                    <TableDataKelas dataJurusan={jurusan} dataGuru={guru} data={kelas} fetchData={fetchData}></TableDataKelas>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
