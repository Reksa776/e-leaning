"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  SidebarInset,
  SidebarProvider,
} from "@/components/ui/sidebar"
import Image from "next/image"

interface Schedule {
  id: number
  image: string | null
  createdAt: string
  updatedAt: string
}

export default function Page() {
  const { data: session, status } = useSession()
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchSchedule()
  }, [])

  const fetchSchedule = async () => {
    try {
      const response = await fetch('/api/schedule')
      if (response.ok) {
        const data = await response.json()
        setSchedule(data)
      }
    } catch (error) {
      console.error('Error fetching schedule:', error)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onload = (e) => {
        setPreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setLoading(true)
    try {
      const response = await fetch('/api/schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ image: preview }),
      })

      if (response.ok) {
        await fetchSchedule()
        setSelectedFile(null)
        setPreview(null)
      } else {
        console.error('Upload failed')
      }
    } catch (error) {
      console.error('Error uploading:', error)
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading") {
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
              <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
                <div className="rounded-lg border bg-card p-6">
                  <Skeleton className="h-6 w-48 mb-4" />
                  <Skeleton className="h-24 w-full mb-4" />
                  <Skeleton className="h-10 w-32" />
                </div>
              </div>
            </div>
          </div>
        </SidebarInset>
      </SidebarProvider>
    );
  }

  if (!session) {
    return <div>Please sign in</div>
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
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6 px-4 lg:px-6">
              <Card>
                <CardHeader>
                  <CardTitle>Jadwal Mata Pelajaran</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {session.user.role === "admin" && (
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="file-upload">Upload Jadwal Baru</Label>
                        <Input
                          id="file-upload"
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="mt-1"
                        />
                      </div>
                      {preview && (
                        <div>
                          <Label>Preview</Label>
                          <div className="mt-2 border rounded p-2 flex justify-center">
                            <Image
                              src={preview}
                              alt="Preview"
                              width={400}
                              height={300}
                              className="max-w-full h-auto"
                            />
                          </div>
                        </div>
                      )}
                      <Button
                        onClick={handleUpload}
                        disabled={!selectedFile || loading}
                      >
                        {loading ? "Uploading..." : "Upload"}
                      </Button>
                    </div>
                  )}

                  {schedule?.image && (
                    <div>
                      <Label>Jadwal Saat Ini</Label>
                      <div className="mt-2 border rounded p-2 flex justify-center">
                        <Image
                          src={schedule.image}
                          alt="Jadwal Mata Pelajaran"
                          width={800}
                          height={600}
                          className="max-w-full h-auto"
                        />
                      </div>
                    </div>
                  )}

                  {!schedule?.image && (
                    <div className="text-center py-8 text-muted-foreground">
                      Belum ada jadwal yang diupload
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
