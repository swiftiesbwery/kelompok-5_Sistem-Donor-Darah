import Icon from './Icon.jsx'

// Warna ikon: tipis dan transparan supaya serasi dengan kartu kaca
const WARNA = {
  merah: 'bg-white/15 text-white',
  biru: 'bg-blue-300/20 text-blue-100',
  kuning: 'bg-amber-300/20 text-amber-100',
  hijau: 'bg-green-300/20 text-green-100',
}

export default function StatCard({ icon, warna = 'merah', judul, nilai, keterangan }) {
  return (
    <div className="kaca flex items-center gap-4 p-5">
      <span className={`grid size-12 shrink-0 place-items-center rounded-xl ${WARNA[warna]}`}>
        <Icon name={icon} className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-medium text-white/70">{judul}</p>
        <p className="font-display text-4xl leading-tight font-extrabold tracking-tight text-white">{nilai}</p>
        <p className="text-[13px] text-white/60">{keterangan}</p>
      </div>
    </div>
  )
}