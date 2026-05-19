"use client"
import Link from "next/link"
import { useState } from "react"
import { Menu, X } from "lucide-react"

export default function Navbar() {
  const [open, setOpen] = useState(false)
  
  return (
    <header className="fixed top-0 left-0 w-full bg-white shadow z-50">
      <div className="max-w-7xl mx-auto flex justify-between items-center px-6 py-4">
        <Link href="/" className="text-xl font-bold text-blue-700">SMK Islamic Centre</Link>
        <nav className="hidden md:flex space-x-6 font-medium">
          <Link href="#beranda">Beranda</Link>
          <Link href="#tentang">Tentang</Link>
          <Link href="#program">Program</Link>
          <Link href="#kontak">Kontak</Link>
        </nav>
        <button onClick={() => setOpen(!open)} className="md:hidden">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="md:hidden bg-white border-t">
          <nav className="flex flex-col space-y-2 px-6 py-4">
            <Link href="#beranda" onClick={() => setOpen(false)}>Beranda</Link>
            <Link href="#tentang" onClick={() => setOpen(false)}>Tentang</Link>
            <Link href="#program" onClick={() => setOpen(false)}>Program</Link>
            <Link href="#kontak" onClick={() => setOpen(false)}>Kontak</Link>
          </nav>
        </div>
      )}
    </header>
  )
}
