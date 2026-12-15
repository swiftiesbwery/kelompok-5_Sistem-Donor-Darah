import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { labelBulan } from '../lib/format.js'
import { ErrorAlert, Loading } from './StateViews.jsx'

// Grafik batang sederhana (SVG murni, tanpa library): donasi & permintaan per bulan.
const WARNA_DONASI = '#b81f33' // darah-600
const WARNA_PERMINTAAN = '#4e7dd0' // biru yang sama dengan status "Diverifikasi"

const L = 640
const T = 290
const KIRI = 34
const ATAS = 16
const BAWAH = 28

/** Batas atas sumbu-Y yang "rapi" + jarak antar garis bantu */
function skala(maks) {
  const langkahMentah = Math.max(1, Math.ceil(maks / 4))
  const pangkat = 10 ** Math.floor(Math.log10(langkahMentah))
  const langkah = [1, 2, 5, 10].map((k) => k * pangkat).find((k) => k >= langkahMentah)
  return { langkah, atas: langkah * 4 }
}

export default function TrenBulanan() {
  const [jumlah, setJumlah] = useState(6)
  const [hasil, setHasil] = useState(null)
  const [error, setError] = useState(null)
  const [memuat, setMemuat] = useState(true)
  const [versi, setVersi] = useState(0)

  useEffect(() => {
    let aktif = true
    setMemuat(true)
    api('/laporan/tren', { params: { jumlah } })
      .then((d) => {
        if (aktif) {
          setHasil(d)
          setError(null)
        }
      })
      .catch((e) => aktif && setError(e))
      .finally(() => aktif && setMemuat(false))
    return () => {
      aktif = false
    }
  }, [jumlah, versi])

  const data = hasil?.data ?? []
  const { langkah, atas } = skala(Math.max(0, ...data.flatMap((b) => [b.donasi, b.permintaan])))
  const lebarArea = L - KIRI - 8
  const tinggiArea = T - ATAS - BAWAH
  const lebarGrup = data.length ? lebarArea / data.length : 0
  const lebarBatang = Math.min(26, lebarGrup * 0.32)
  const y = (nilai) => ATAS + tinggiArea - (nilai / atas) * tinggiArea

  return (
    <section className="kartu p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Tren bulanan</h2>
          <p className="mt-1 text-sm text-stone-500">Donasi masuk dan permintaan darah per bulan.</p>
        </div>
        <select className="input-dasar w-auto" value={jumlah} onChange={(e) => setJumlah(Number(e.target.value))} aria-label="Rentang bulan">
          <option value={6}>6 bulan terakhir</option>
          <option value={12}>12 bulan terakhir</option>
        </select>
      </div>

      {error ? (
        <ErrorAlert error={error} onRetry={() => setVersi((v) => v + 1)} />
      ) : !hasil ? (
        <Loading teks="Memuat grafik..." className="py-16" />
      ) : (
        <div className={memuat ? 'opacity-50 transition' : 'transition'}>
          <div className="mb-3 flex flex-wrap gap-x-6 gap-y-1 text-sm">
            <span className="flex items-center gap-2"><i className="size-3 rounded-sm" style={{ background: WARNA_DONASI }} /> Donasi <b>{hasil.total.donasi}</b></span>
            <span className="flex items-center gap-2"><i className="size-3 rounded-sm" style={{ background: WARNA_PERMINTAAN }} /> Permintaan <b>{hasil.total.permintaan}</b></span>
          </div>

          <svg viewBox={`0 0 ${L} ${T}`} className="w-full" role="img" aria-label={`Grafik donasi dan permintaan per bulan, ${jumlah} bulan terakhir`}>
            {[0, 1, 2, 3, 4].map((i) => {
              const nilai = i * langkah
              return (
                <g key={i}>
                  <line x1={KIRI} x2={L - 8} y1={y(nilai)} y2={y(nilai)} stroke="#e7e5e4" strokeDasharray={i === 0 ? undefined : '3 4'} />
                  <text x={KIRI - 8} y={y(nilai) + 4} textAnchor="end" fontSize="11" fill="#78716c">{nilai}</text>
                </g>
              )
            })}
            {data.map((b, i) => {
              const tengah = KIRI + lebarGrup * i + lebarGrup / 2
              return (
                <g key={b.bulan}>
                  {[
                    { nilai: b.donasi, x: tengah - lebarBatang - 1.5, warna: WARNA_DONASI, nama: 'Donasi' },
                    { nilai: b.permintaan, x: tengah + 1.5, warna: WARNA_PERMINTAAN, nama: 'Permintaan' },
                  ].map((batang) => (
                    <g key={batang.nama}>
                      <rect x={batang.x} y={y(batang.nilai)} width={lebarBatang} height={Math.max(0, ATAS + tinggiArea - y(batang.nilai))} rx="3" fill={batang.warna}>
                        <title>{`${labelBulan(b.bulan, true)} · ${batang.nama}: ${batang.nilai}`}</title>
                      </rect>
                      {batang.nilai > 0 && (
                        <text x={batang.x + lebarBatang / 2} y={y(batang.nilai) - 4} textAnchor="middle" fontSize="11" fontWeight="600" fill="#44403c">{batang.nilai}</text>
                      )}
                    </g>
                  ))}
                  <text x={tengah} y={T - 8} textAnchor="middle" fontSize="12" fill="#57534e">{labelBulan(b.bulan, jumlah > 6)}</text>
                </g>
              )
            })}
          </svg>

          {/* Versi teks untuk pembaca layar */}
          <table className="sr-only">
            <caption>Donasi dan permintaan per bulan</caption>
            <thead><tr><th>Bulan</th><th>Donasi</th><th>Permintaan</th></tr></thead>
            <tbody>{data.map((b) => <tr key={b.bulan}><td>{labelBulan(b.bulan, true)}</td><td>{b.donasi}</td><td>{b.permintaan}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </section>
  )
}
