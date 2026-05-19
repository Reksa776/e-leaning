import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"

export default function Contact() {
  return (
    <section id="kontak" className="py-20 px-6 bg-white">
      <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-3xl font-bold mb-8 text-blue-700">Hubungi Kami</h2>
        <form className="space-y-4 max-w-xl mx-auto text-left">
          <Input placeholder="Nama Lengkap" />
          <Input placeholder="Email" type="email" />
          <Textarea placeholder="Pesan Anda" />
          <Button className="w-full bg-blue-700 hover:bg-blue-600 text-white">Kirim Pesan</Button>
        </form>
      </div>
    </section>
  )
}
