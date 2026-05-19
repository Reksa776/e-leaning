"use client";
import { AppSidebar } from "@/components/app-sidebar";
import { SiteHeader } from "@/components/site-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import TableDataGuru from "@/components/table/TableDataGuru";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { FormTambah } from "@/components/form/Guru/FormTambah";
import axios from "axios";
interface Guru {
  id: number;
  nip: string;
  nama_lengkap: string;
  jenis_kelamin: string;
  mapel: string;
  jabatan: string;
  alamat: string;
}
interface Mapel {
  id: number;
  mapel: string;
}
interface Kelas {
  id: number;
  kode_kelas: string;
  jurusan: string;
}

export default function Page() {
  const [guru, setGuru] = useState<Guru[]>([]);
  const [mapel, setMapel] = useState<Mapel[]>([]);
  const [kelas, setKelas] = useState<Kelas[]>([]);

  const fetchGuru = async () => {
    const dataGuru = await axios.get("/api/guru");
    setGuru(dataGuru.data);
    const dataMapel = await axios.get("/api/mapel");
    setMapel(dataMapel.data);
    const dataKelas = await axios.get("/api/kelas");
    setKelas(dataKelas.data);
  };

  useEffect(() => {
    fetchGuru();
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
                <div className="font-semibold text-2xl">Data Guru</div>
              </div>
              <div className="w-full px-4 lg:px-6">
                <div>
                  <FormTambah dataKelas={kelas} dataMapel={mapel} onLoad={fetchGuru}></FormTambah>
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
                    <TableDataGuru dataMapel={mapel} data={guru} dataKelas={kelas} fetchGuru={fetchGuru}></TableDataGuru>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
