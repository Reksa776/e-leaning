"use client"
import { redirect, useRouter } from "next/navigation"
import { AppSidebar } from "@/components/app-sidebar"
import { ChartAreaInteractive } from "@/components/chart-area-interactive"
import { SectionCards } from "@/components/section-cards"
import { SiteHeader } from "@/components/site-header"
import TeacherIdentity from "@/components/TeacherIdentity"
import StudentIdentity from "@/components/StudentIdentity"
import AdminDashboard from "@/components/AdminDashboard"
import { SkeletonDashboard } from "@/components/ui/skeleton-dashboard"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"

import * as React from "react"
import { useSession } from "next-auth/react"

export default function Page() {
  const { data: session, status } = useSession()
  const router = useRouter()

  React.useEffect(() => {
    if (status === "loading") return // tunggu loading selesai
    if (!session) {
      // redirect hanya sekali ke login
      router.push("/signin")
    }
  }, [session, status, router])

  if (status === "loading" || !session) {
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
          <SkeletonDashboard />
        </SidebarInset>
      </SidebarProvider>
    );
  }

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
              {session.user.role === "admin" && (
                <div className="px-4 lg:px-6">
                  <AdminDashboard />
                </div>
              )}
              {session.user.role === "guru" && (
                <div className="px-4 lg:px-6">
                  <TeacherIdentity />
                </div>
              )}
              {session.user.role === "siswa" && (
                <div className="px-4 lg:px-6">
                  <StudentIdentity />
                </div>
              )}
              {/* {session.user.role !== "admin" && <SectionCards />}
              {session.user.role !== "admin" && (
                <div className="px-4 lg:px-6">
                  <ChartAreaInteractive />
                </div>
              )} */}
              {/* <DataTable data={data} /> */}
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
