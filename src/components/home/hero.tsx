import { Button } from "@/components/ui/button"
import Link from "next/link"

export default function Hero() {
  return (
    <section
      id="beranda"
      className="min-h-screen flex flex-col justify-center items-center text-center bg-gradient-to-br from-blue-700 to-blue-500 text-white px-6"
    >
      <h1 className="text-4xl md:text-6xl font-bold mb-4">
        Selamat Datang di SMK Islamic Centre
      </h1>
      <p className="max-w-2xl text-lg md:text-xl mb-8">
        Mencetak generasi unggul, berakhlak mulia, dan siap menghadapi dunia industri modern.
      </p>
      <Link href="/signin">
        <Button size="lg" className="bg-white text-blue-700 hover:bg-gray-100">
          Login
        </Button>
      </Link>
    </section>
  )
}
