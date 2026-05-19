import { Card } from '../ui/card'


const demo = Array.from({ length: 6 }).map((_, i) => ({
    id: i + 1, title: `Pengumuman ${i + 1}`, excerpt: 'Ringkasan berita singkat.'
}))


export default function BeritaGrid() {
    return (
        <div>
            <h2 className="text-2xl font-semibold text-center">Berita & Pengumuman</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
                {demo.map(d => (
                    <Card key={d.id}>
                        <h4 className="font-semibold">{d.title}</h4>
                        <p className="text-sm text-slate-600 mt-2">{d.excerpt}</p>
                        <a className="mt-4 inline-block text-primary">Baca selengkapnya →</a>
                    </Card>
                ))}
            </div>
        </div>
    )
}