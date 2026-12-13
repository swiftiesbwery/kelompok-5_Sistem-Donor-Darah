import Icon from './Icon.jsx'

/** Nomor halaman ringkas: 1 2 3 … 7 */
function nomorHalaman(sekarang, total) {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)
  const set = new Set([1, total, sekarang - 1, sekarang, sekarang + 1].filter((n) => n >= 1 && n <= total))
  if (sekarang <= 3) [2, 3].forEach((n) => set.add(n))
  const urut = [...set].sort((a, b) => a - b)
  const hasil = []
  urut.forEach((n, i) => {
    if (i > 0 && n - urut[i - 1] > 1) hasil.push('…')
    hasil.push(n)
  })
  return hasil
}

export default function Pagination({ meta, onChange, satuan = 'data' }) {
  if (!meta || meta.total === 0) return null
  const { page, limit, total, totalPages } = meta
  const dari = (page - 1) * limit + 1
  const sampai = Math.min(page * limit, total)
  const dasar = 'grid size-10 place-items-center rounded-xl border text-[15px] font-medium transition'
  const kelasTombol = `${dasar} border-white/25 bg-white/10 text-white hover:bg-white/20 disabled:opacity-40 disabled:hover:bg-white/10`
  const kelasAktif = `${dasar} border-[#fbf0ec] bg-[#fbf0ec] font-bold text-[#7a1513]`

  return (
    <div className="flex flex-col items-center justify-between gap-3 border-t border-white/15 px-6 py-4 sm:flex-row">
      <p className="text-sm text-white/65">
        Menampilkan {dari} sampai {sampai} dari {total} {satuan}
      </p>
      <nav className="flex items-center gap-2" aria-label="Halaman">
        <button className={kelasTombol} onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Sebelumnya">
          <Icon name="chevronLeft" className="size-4" />
        </button>
        {nomorHalaman(page, totalPages).map((n, i) =>
          n === '…' ? (
            <span key={`titik-${i}`} className="px-1 text-white/50">…</span>
          ) : (
            <button
              key={n}
              onClick={() => onChange(n)}
              aria-current={n === page ? 'page' : undefined}
              className={n === page ? kelasAktif : kelasTombol}
            >
              {n}
            </button>
          ),
        )}
        <button className={kelasTombol} onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Berikutnya">
          <Icon name="chevronRight" className="size-4" />
        </button>
      </nav>
    </div>
  )
}