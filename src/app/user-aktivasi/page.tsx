"use client";
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { FormTambah } from "@/components/form/Siswa/formTambah"
import axios from "axios"
import { useEffect, useState } from "react"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import TableDataSiswa from "@/components/table/TableDataSiswa"
import TabelDataUserPengguna from "@/components/table/TableDataUserPengguna";
import TabelDataUserAktivasi from "@/components/table/TabelDataUserAktivasi";

interface UserPengguna{
  name: string,
  role: string
};

export default function Page() {
  const [user, setUser] = useState<UserPengguna[]>([]);

  const fetchUser = async () => {
    const res = await axios.get("/api/user-pengguna");
    setUser(res.data);
  };

  useEffect(() => {
    fetchUser();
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
                <div className="font-semibold text-2xl">User Pengguna</div>
              </div>
              <div className="w-full px-4 lg:px-6">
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
                    <TabelDataUserAktivasi data={user} fetchUser={fetchUser}></TabelDataUserAktivasi>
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
