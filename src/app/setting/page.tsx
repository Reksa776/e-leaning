"use client"

import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import { useEffect, useState } from "react"
import Image from "next/image"
import { useSetting } from "@/context/SettingContext"

interface AppSetting {
  id: number
  title: string
  nama_sekolah?: string | null
  logo?: string
  background?: string
}

export default function Page() {
  const { setting, refreshSetting, updateSetting } = useSetting()
  const [title, setTitle] = useState("")
  const [schoolName, setSchoolName] = useState("")
  const [logo, setLogo] = useState<File | null>(null)
  const [background, setBackground] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (setting) {
      setTitle(setting.title)
      setSchoolName(setting.nama_sekolah || "")
    }
  }, [setting])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    // 🔒 Validasi ulang logo (PNG only)
    if (logo && logo.type !== "image/png") {
      alert("Logo harus berformat PNG")
      setLoading(false)
      return
    }

    const formData = new FormData()
    formData.append("title", title)
    formData.append("nama_sekolah", schoolName)
    if (logo) formData.append("logo", logo)
    if (background) formData.append("background", background)

    try {
      const res = await fetch("/api/setting", {
        method: "POST",
        body: formData,
      })
      if (res.ok) {
        const savedSetting = await res.json()
        
        // Update local state immediately for real-time effect
        updateSetting({
          title: savedSetting.title,
          nama_sekolah: savedSetting.nama_sekolah,
          logo: savedSetting.logo,
          background: savedSetting.background,
        })
        
        // Also refresh from server to ensure consistency
        await refreshSetting()
        
        setLogo(null)
        setBackground(null)
      }
    } catch (error) {
      console.error("Error saving setting:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "18rem",
          "--header-height": "3rem",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />

        <div className="flex flex-1 justify-center px-4 py-6 md:px-8">
          <div className="w-full max-w-5xl">
            <h1 className="mb-8 text-2xl font-bold">
              Pengaturan Aplikasi
            </h1>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* LOGO (PNG ONLY) */}
                <Card className="h-full min-h-[260px]">
                  <CardHeader>
                    <CardTitle>Logo Aplikasi</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="logo" className="mb-2">
                        Upload Logo (PNG)
                      </Label>
                      <Input
                        id="logo"
                        type="file"
                        accept="image/png"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (!file) return

                          if (file.type !== "image/png") {
                            alert("Logo harus berformat PNG")
                            e.target.value = ""
                            return
                          }

                          setLogo(file)
                        }}
                      />
                      <p className="text-sm text-muted-foreground mt-1">
                        * Hanya mendukung format PNG
                      </p>
                    </div>

                    {setting?.logo && (
                      <div>
                        <Label className="mb-2">
                          Preview Logo Saat Ini
                        </Label>
                        <div className="mt-2">
                          <Image
                            src={`${setting.logo}`}
                            alt="Current Logo"
                            width={140}
                            height={140}
                            className="rounded-md border bg-muted p-2 object-contain"
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* NAMA SEKOLAH */}
                <Card className="h-full min-h-[200px]">
                  <CardHeader>
                    <CardTitle>Nama Sekolah</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Label htmlFor="schoolName">
                      Masukkan nama sekolah
                    </Label>
                    <Input
                      id="schoolName"
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      placeholder="Masukkan nama sekolah"
                    />
                  </CardContent>
                </Card>

                {/* JUDUL APLIKASI */}
                <Card className="h-full min-h-[200px] md:col-span-2">
                  <CardHeader>
                    <CardTitle>Judul Aplikasi</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Label htmlFor="title">
                      Masukkan judul aplikasi
                    </Label>
                    <Input
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Masukkan judul aplikasi"
                    />
                  </CardContent>
                </Card>

                {/* BACKGROUND */}
                <Card className="h-full min-h-[260px] md:col-span-2">
                  <CardHeader>
                    <CardTitle>Background Aplikasi</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="background" className="mb-2">
                        Upload Background
                      </Label>
                      <Input
                        id="background"
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                          setBackground(e.target.files?.[0] || null)
                        }
                      />
                    </div>

                    {setting?.background && (
                      <div>
                        <Label>
                          Preview Background Saat Ini
                        </Label>
                        <div className="mt-2">
                          <Image
                            src={setting.background}
                            alt="Current Background"
                            width={600}
                            height={240}
                            className="rounded-md border object-cover"
                          />
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* BUTTON */}
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full md:w-auto px-10"
                >
                  {loading
                    ? "Menyimpan..."
                    : setting
                    ? "Update Pengaturan"
                    : "Simpan Pengaturan"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
