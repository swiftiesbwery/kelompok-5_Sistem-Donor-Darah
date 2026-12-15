import Icon from './Icon.jsx'

// Warna ikon kartu angka (tema terang, sama seperti halaman klien)
const WARNA = {
  merah: 'bg-darah-100 text-darah-700',
  biru: 'bg-blue-100 text-blue-700',
  kuning: 'bg-amber-100 text-amber-700',
  hijau: 'bg-green-100 text-green-700',
}

export default function StatCard({ icon, warna = 'merah', judul, nilai, keterangan }) {
  return (
    <div className="kartu flex items-center gap-4 p-5">
      <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${WARNA[warna]}`}>
        <Icon name={icon} className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-stone-500">{judul}</p>
        <p className="font-display text-4xl leading-tight font-extrabold tracking-tight">{nilai}</p>
        <p className="text-[13px] text-stone-500">{keterangan}</p>
      </div>
    </div>
  )
}
