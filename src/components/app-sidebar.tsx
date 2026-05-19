"use client"

import * as React from "react"
import Image from "next/image"
import {
  IconCalendarDue,
  IconChalkboardTeacher,
  IconChartArrowsVertical,
  IconChartBar,
  IconDashboard,
  IconDevicesQuestion,
  IconFilePencil,
  IconIdBadge2,
  IconInnerShadowTop,
  IconLayoutGridRemove,
  IconLayoutKanbanFilled,
  IconListDetails,
  IconSchool,
  IconSortAscending2Filled,
  IconUsersGroup,
  IconWorldCog,
} from "@tabler/icons-react"

import { NavDocuments } from "@/components/nav-documents"
import { NavMain } from "@/components/nav-main"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { NavPanel } from "./nav-panel"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useSetting } from "@/context/SettingContext"

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: IconDashboard,
    },
  ],
  navPanel: [
    {
      title: "User Aktivasi",
      url: "/user-aktivasi",
      icon: IconListDetails,
    },
    {
      title: "User Pengguna",
      url: "/user-pengguna",
      icon: IconChartBar,
    },
    {
      title: "Setting Aplikasi",
      url: "/setting",
      icon: IconWorldCog,
    },
  ],
  admin: [
    {
      name: "Data Pengajar/Guru",
      url: "/data-guru",
      icon: IconChalkboardTeacher,
    },
    {
      name: "Data Siswa",
      url: "/data-siswa",
      icon: IconSchool,
    },
    {
      name: "Data Mapel",
      url: "/data-mapel",
      icon: IconFilePencil
    },
    {
      name: "Daftar Mapel",
      url: "/daftar-mapel",
      icon: IconCalendarDue
    },
    {
      name: "Data Kelas",
      url: "/data-kelas",
      icon: IconIdBadge2,
    },
    {
      name: "Data Jurusan",
      url: "/daftar-jurusan",
      icon: IconLayoutGridRemove,
    },
  ],
  guru: [
    {
      name: "Materi/Modul",
      url: "/materi",
      icon: IconLayoutGridRemove,
    },
    {
      name: "Daftar Mapel",
      url: "/daftar-mapel",
      icon: IconCalendarDue
    },
    {
      name: "Ujian",
      url: "/daftar-ujian",
      icon: IconLayoutKanbanFilled
    },
    {
      name: "Nilai Ujian",
      url: "/nilai-ujian",
      icon: IconChartArrowsVertical
    },
  ],
  siswa: [
    {
      name: "Materi/Modul",
      url: "/materi",
      icon: IconLayoutGridRemove,
    },
    {
      name: "Daftar Mapel",
      url: "/daftar-mapel",
      icon: IconCalendarDue
    },
    {
      name: "Ujian",
      url: "/daftar-ujian",
      icon: IconDevicesQuestion
    },
    {
      name: "Nilai Ujian",
      url: "/nilai-ujian",
      icon: IconChartArrowsVertical
    },
    {
      name: "Grup Diskusi",
      url: "/grup-diskusi",
      icon: IconUsersGroup
    },
  ],
}


interface DecodedToken {
  id: string
  username: string
  role: "admin" | "guru" | "siswa"
  exp?: number
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const { data: session } = useSession()
  const { setting } = useSetting()

  // Ambil role dari session
  const role = session?.user?.role || "guest"

  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            >
              <a href="#" className="flex items-center gap-2">
                {setting?.logo ? (
                  <div className="relative w-8 h-8">
                    <Image
                      src={setting.logo}
                      alt="Logo"
                      fill
                      className="object-contain"
                    />
                  </div>
                ) : (
                  <IconInnerShadowTop className="!size-5" />
                )}
                <span className="text-base font-semibold">{setting?.title || 'E-Learning'}</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
        {role === "admin" ? (
          <SidebarContent>
            <NavMain items={data.navMain} />
            <NavPanel items={data.navPanel} />
            <NavDocuments items={data.admin} />
          </SidebarContent>
        ) : role === "guru" ? (
          <SidebarContent>
            <NavMain items={data.navMain} />
            <NavDocuments items={data.guru} />
          </SidebarContent>
        ) : role === "siswa" ? (
          <SidebarContent>
            <NavMain items={data.navMain} />
            <NavDocuments items={data.siswa} />
          </SidebarContent>
        ) : null}
        <SidebarFooter>
          <NavUser user={data.user} />
        </SidebarFooter>
    </Sidebar>
  )
}
