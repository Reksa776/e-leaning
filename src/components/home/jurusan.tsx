import { Card } from '../ui/card'


const list = [
    'Rekayasa Perangkat Lunak',
    'Teknik Komputer dan Jaringan',
    'Teknik Audio Video',
    'Perhotelan',
    'Administrasi Perkantoran',
    'Teknik Pendingin & Tata Udara',
]


export default function Jurusan() {
    return (
        <div>
            <h2 className="text-2xl font-semibold text-center">Jurusan</h2>
            <p className="text-center text-slate-600 mt-2">Program keahlian unggulan</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
                {list.map((l, i) => (
                    <Card key={i} className="hover:scale-105 transition-transform">
                        <h4 className="font-semibold mb-2">{l}</h4>
                        <p className="text-sm text-slate-600">Deskripsi singkat jurusan.</p>
                    </Card>
                ))}
            </div>
        </div>
    )
}