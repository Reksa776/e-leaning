"use client";
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { FormTambah } from "@/components/form/Jurusan/FormTambah"
import axios from "axios"
import { useEffect, useState } from "react"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import TableJurusan from "@/components/table/TableJurusan";
interface Jurusan {
  id: number;
  jurusan: string;
}

export default function Page() {
  const [jurusan, setJurusan] = useState<Jurusan[]>([]);

  const fetchJurusan = async () => {
    const res = await axios.get("/api/jurusan");
    setJurusan(res.data);
  };

  useEffect(() => {
    fetchJurusan();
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
                <div className="font-semibold text-2xl">Data Jurusan</div>
              </div>
              <div className="w-full px-4 lg:px-6">
                <div>
                  <FormTambah onLoad={fetchJurusan}></FormTambah>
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
                    <TableJurusan data={jurusan} fetchJurusan={fetchJurusan}></TableJurusan>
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
