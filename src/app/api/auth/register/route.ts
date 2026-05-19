import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { Status } from "@prisma/client";
let data:
  | {
      id: number;
      nama_lengkap: string;
      jenis_kelamin: string;
      alamat: string;
      createdAt: Date;
      nisn?: string;
      nip?: string;
      jabatan?: string;
    }
  | null = null;

export async function POST(req: Request) {
  try {
    const { username, password, role } = await req.json();

    if (!["guru", "siswa"].includes(role)) {
      return NextResponse.json({ error: "Role tidak valid." }, { status: 400 });
    }

    let existingUser;
    // 🔍 Cek apakah user sudah terdaftar berdasarkan role
    // eslint-disable-next-line prefer-const
    existingUser = await prisma.user.findUnique({
      where: { username: username },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "NIP/NUPTK atau NISN sudah terdaftar." },
        { status: 400 }
      );
    }

    // ✅ Validasi NIP/NUPTK ada di tabel guru
    if (role === "guru") {
      data = await prisma.guru.findFirst({
        where: { nip: username },
        select: {
          id: true,
          nip: true,
          nama_lengkap: true,
          jenis_kelamin: true,
          jabatan: true,
          alamat: true,
          createdAt: true,
        },
      });

      if (!data) {
        return NextResponse.json(
          { error: "NIP/NUPTK tidak ditemukan dalam data guru." },
          { status: 404 }
        );
      }
    }

    // ✅ Validasi NISN ada di tabel siswa
    if (role === "siswa") {
      data = await prisma.siswa.findFirst({
        where: { nisn: username },
        select: {
          id: true,
          nisn: true,
          nama_lengkap: true,
          jenis_kelamin: true,
          alamat: true,
          createdAt: true,
        },
      });

      if (!data) {
        return NextResponse.json(
          { error: "NISN tidak ditemukan dalam data siswa." },
          { status: 404 }
        );
      }
    }

    if (!data) {
      return NextResponse.json(
        { error: "Data pengguna tidak ditemukan." },
        { status: 404 }
      );
    }

    // 🔒 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 💾 Simpan user baru ke database
    const dataUser = {
      username: username,
      password: hashedPassword,
      name: data.nama_lengkap,
      role,
      status: Status.pending,
    };
    const newUser = await prisma.user.create({ data: dataUser });

    return NextResponse.json({
      message:
        "Registrasi berhasil! Tunggu admin memverifikasi akun Anda sebelum login.",
      user: {
        id: newUser.id,
        role: newUser.role,
        status: newUser.status,
      },
    });
  } catch (error) {
    console.error("❌ Error register:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
