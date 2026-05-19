import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { writeFile, mkdir, unlink } from 'fs/promises'
import path from 'path'
import { revalidatePath } from 'next/cache'

const prisma = new PrismaClient()

export async function GET() {
  try {
    // Get the first setting or create default if none exists
    let setting = await prisma.appSetting.findFirst()

    if (!setting) {
      setting = await prisma.appSetting.create({
        data: {
          title: 'E-Learning App'
        }
      })
    }

    return NextResponse.json(setting)
  } catch (error) {
    console.error('Error fetching setting:', error)
    return NextResponse.json({ error: 'Failed to fetch setting' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const title = formData.get('title') as string
    const nama_sekolah = formData.get('nama_sekolah') as string
    const logo = formData.get('logo') as File | null
    const background = formData.get('background') as File | null

    let logoPath: string | null = null
    let backgroundPath: string | null = null

    // Get existing setting to delete old files if new ones are uploaded
    const existingSetting = await prisma.appSetting.findFirst()

    // Handle logo upload
    if (logo) {
      // Delete old logo file if exists
      if (existingSetting?.logo) {
        const oldLogoPath = path.join(process.cwd(), 'public', existingSetting.logo)
        try {
          await unlink(oldLogoPath)
        } catch (err) {
          console.warn('Failed to delete old logo:', err)
        }
      }

      const logoBuffer = Buffer.from(await logo.arrayBuffer())
      const logoFileName = `logo_${Date.now()}_${logo.name}`
      const logoDir = path.join(process.cwd(), 'public', 'uploads')

      // Ensure directory exists
      await mkdir(logoDir, { recursive: true })

      const logoFullPath = path.join(logoDir, logoFileName)
      await writeFile(logoFullPath, logoBuffer)
      logoPath = `/uploads/${logoFileName}`
    }

    // Handle background upload
    if (background) {
      // Delete old background file if exists
      if (existingSetting?.background) {
        const oldBackgroundPath = path.join(process.cwd(), 'public', existingSetting.background)
        try {
          await unlink(oldBackgroundPath)
        } catch (err) {
          console.warn('Failed to delete old background:', err)
        }
      }

      const backgroundBuffer = Buffer.from(await background.arrayBuffer())
      const backgroundFileName = `background_${Date.now()}_${background.name}`
      const backgroundDir = path.join(process.cwd(), 'public', 'uploads')

      // Ensure directory exists
      await mkdir(backgroundDir, { recursive: true })

      const backgroundFullPath = path.join(backgroundDir, backgroundFileName)
      await writeFile(backgroundFullPath, backgroundBuffer)
      backgroundPath = `/uploads/${backgroundFileName}`
    }

    // Get existing setting or create new one
    let setting = existingSetting

    if (setting) {
      // Update existing setting
      const settingWithNamaSekolah = setting as { id: number; title: string; nama_sekolah?: string | null; logo?: string | null; background?: string | null; createdAt: Date; updatedAt: Date }
      setting = await prisma.appSetting.update({
        where: { id: setting.id },
        data: {
          title: title || settingWithNamaSekolah.title,
          nama_sekolah: nama_sekolah || settingWithNamaSekolah.nama_sekolah,
          ...(logoPath !== null && { logo: logoPath }),
          ...(backgroundPath !== null && { background: backgroundPath }),
          updatedAt: new Date()
        }
      })
    } else {
      // Create new setting
      setting = await prisma.appSetting.create({
        data: {
          title: title || 'E-Learning App',
          nama_sekolah: nama_sekolah,
          logo: logoPath,
          background: backgroundPath
        }
      })
    }

    return NextResponse.json(setting)
  } catch (error) {
    console.error('Error saving setting:', error)
    return NextResponse.json({ error: 'Failed to save setting' }, { status: 500 })
  }
}
