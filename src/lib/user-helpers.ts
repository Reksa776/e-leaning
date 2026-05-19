import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

/**
 * Get the Guru ID from session user
 * @param sessionUser - The session user object
 * @returns Guru ID or null if not found
 */
export async function getGuruIdFromSession(sessionUser: { id: string; username: string; role: string }) {
  if (sessionUser.role !== 'guru') return null

  const guru = await prisma.guru.findUnique({
    where: { nip: sessionUser.username }
  })

  return guru?.id || null
}

/**
 * Get the Siswa ID from session user
 * @param sessionUser - The session user object
 * @returns Siswa ID or null if not found
 */
export async function getSiswaIdFromSession(sessionUser: { id: string; username: string; role: string }) {
  if (sessionUser.role !== 'siswa') return null

  const siswa = await prisma.siswa.findUnique({
    where: { nisn: sessionUser.username }
  })

  return siswa?.id || null
}

/**
 * Get the correct entity ID based on user role
 * @param sessionUser - The session user object
 * @returns Guru ID for gurus, Siswa ID for siswas, null otherwise
 */
export async function getEntityIdFromSession(sessionUser: { id: string; username: string; role: string }) {
  if (sessionUser.role === 'guru') {
    return await getGuruIdFromSession(sessionUser)
  } else if (sessionUser.role === 'siswa') {
    return await getSiswaIdFromSession(sessionUser)
  }
  return null
}
