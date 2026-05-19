import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const programs = [
  { title: "Teknik Komputer & Jaringan", desc: "Belajar jaringan komputer, server, dan keamanan siber." },
  { title: "Rekayasa Perangkat Lunak", desc: "Membuat aplikasi berbasis web, mobile, dan AI." },
  { title: "Multimedia", desc: "Desain grafis, video editing, animasi, dan produksi konten." },
]

export default function Programs() {
  return (
    <section id="program" className="py-20 bg-gray-50 px-6">
      <div className="max-w-6xl mx-auto text-center">
        <h2 className="text-3xl font-bold mb-10 text-blue-700">Program Keahlian</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {programs.map((p, i) => (
            <Card key={i} className="shadow-lg border border-gray-100">
              <CardHeader>
                <CardTitle>{p.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">{p.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
