"use client"

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react"

interface AppSetting {
  id: number
  title: string
  nama_sekolah?: string | null
  logo?: string | null
  background?: string | null
  createdAt?: Date
  updatedAt?: Date
}

interface SettingContextType {
  setting: AppSetting | null
  loading: boolean
  refreshSetting: () => Promise<void>
  updateSetting: (newSetting: Partial<AppSetting>) => void
}

const SettingContext = createContext<SettingContextType | undefined>(undefined)

export function SettingProvider({ children }: { children: ReactNode }) {
  const [setting, setSetting] = useState<AppSetting | null>(null)
  const [loading, setLoading] = useState(true)

  const fetchSetting = useCallback(async () => {
    try {
      const res = await fetch("/api/setting", {
        cache: "no-store",
      })
      if (res.ok) {
        const data = await res.json()
        setSetting(data)
      }
    } catch (error) {
      console.error("Failed to fetch setting:", error)
    } finally {
      setLoading(false)
    }
  }, [])

  // Initial fetch
  useEffect(() => {
    fetchSetting()
  }, [fetchSetting])

  // Update setting locally (for real-time updates)
  const updateSetting = useCallback((newSetting: Partial<AppSetting>) => {
    setSetting((prev) => {
      if (!prev) return prev
      return { ...prev, ...newSetting }
    })
  }, [])

  // Force refresh from server
  const refreshSetting = useCallback(async () => {
    setLoading(true)
    await fetchSetting()
  }, [fetchSetting])

  return (
    <SettingContext.Provider
      value={{
        setting,
        loading,
        refreshSetting,
        updateSetting,
      }}
    >
      {children}
    </SettingContext.Provider>
  )
}

export function useSetting() {
  const context = useContext(SettingContext)
  if (context === undefined) {
    throw new Error("useSetting must be used within a SettingProvider")
  }
  return context
}

