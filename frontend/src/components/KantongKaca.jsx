import { useEffect, useState } from 'react'
import '@fontsource/anton' // huruf poster untuk label golongan

/**
 * Kantong darah bergaya poster (krem + garis gelap tebal) untuk Dashboard dan Stok Kantong.
 * Tinggi isi mengikuti stok dan naik halus saat pertama tampil serta tiap data diperbarui.
 *
 * props:
 *  - kode: "A+"      - stok: angka      - status: 'AMAN' | 'MENIPIS' | 'KOSONG'
 *  - kapasitas: stok sebanyak ini = kantong penuh (samakan dengan StokPoster)
 *  - ukuran: 'normal' | 'kecil'
 */
const UKURAN = {
  normal: { lebar: 40, tinggi: 54 },
  kecil: { lebar: 34, tinggi: 46 },
}

export default function KantongKaca({ kode, stok = 0, status = 'AMAN', kapasitas = 30, ukuran = 'normal' }) {
  const [siap, setSiap] = useState(false)
  useEffect(() => {
    const t = requestAnimationFrame(() => setSiap(true)) // memicu animasi isi naik saat pertama tampil
    return () => cancelAnimationFrame(t)
  }, [])

  const { lebar, tinggi } = UKURAN[ukuran] ?? UKURAN.normal
  const persen = stok <= 0 ? 0 : Math.max(10, Math.min(100, (stok / kapasitas) * 100)) * 0.92
  const menipis = status !== 'AMAN'

  return (
    <div className="relative inline-block" role="img" aria-label={`Kantong ${kode}: ${stok}${menipis ? ', menipis' : ''}`}>
      {/* cincin gantungan */}
      <span className="mx-auto mb-0.5 block size-2.5 rounded-full border-[2.5px] border-[#3a0b08]" />

      <div
        className="relative overflow-hidden rounded-[12px] border-[3px] border-[#3a0b08] bg-[#f6eadf]"
        style={{ width: lebar, height: tinggi }}
      >
        <div
          className="absolute inset-x-0 bottom-0 bg-[#a8302d] transition-[height] duration-[900ms] ease-[cubic-bezier(0.2,0.8,0.2,1)]"
          style={{ height: `${siap ? persen : 0}%` }}
        />
        <span className="font-poster absolute top-[46%] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[5px] border-2 border-[#3a0b08] bg-white px-1 text-[10px] leading-[1.3] text-[#70100f]">
          {kode}
        </span>
      </div>

      {menipis && (
        <span className="absolute top-0 -right-2 grid size-[15px] place-items-center rounded-full border-[1.5px] border-[#f6eadf] bg-[#3a0b08] text-[9px] font-bold text-[#f6eadf]">
          !
        </span>
      )}
    </div>
  )
}
