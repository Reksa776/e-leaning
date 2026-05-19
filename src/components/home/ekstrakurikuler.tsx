import { Card } from '../ui/card'


const items = ['Pramuka', 'Paskibra', 'OSIS', 'Praktek Industri', 'Rohis']


export default function Ekstra(){
return (
<div>
<h2 className="text-2xl font-semibold text-center">Ekstrakurikuler</h2>
<p className="text-center text-slate-600 mt-2">Kegiatan non-akademik yang membentuk karakter</p>
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
{items.map((it,i)=> (
<Card key={i}>
<h4 className="font-semibold">{it}</h4>
<p className="text-sm text-slate-600 mt-2">Keterangan singkat.</p>
</Card>
))}
</div>
</div>
)
}