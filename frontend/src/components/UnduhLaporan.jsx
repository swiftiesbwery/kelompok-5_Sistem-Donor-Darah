import { useState } from 'react'
import { unduhCsv } from '../lib/api.js'
import { opsiBulan } from '../lib/format.js'
import { useToast } from '../context/ToastContext.jsx'
import Icon from './Icon.jsx'

const LAPORAN = [
  { kunci: 'stok', label: 'Stok kantong', ket: 'Semua kantong saat ini', pakaiBulan: false },
  { kunci: 'donasi', label: 'Donasi', ket: 'Data pendonor & kantong', pakaiBulan: true },
  { kunci: 'permintaan', label: 'Permintaan', ket: 'Status & kebutuhan darah', pakaiBulan: true },
]

/** Kartu "Laporan bulanan": pilih bulan, lalu unduh CSV untuk stok, donasi, dan permintaan */
export default function UnduhLaporan() {
  const toast = useToast()
  const [bulan, setBulan] = useState(opsiBulan(1)[0].value) // default: bulan ini
  const [sedang, setSedang] = useState(null)

  async function unduh(l) {
    setSedang(l.kunci)
    try {
      const nama = await unduhCsv(`/laporan/${l.kunci}.csv`, l.pakaiBulan ? { bulan } : {})
      toast(`${nama} berhasil diunduh`)
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setSedang(null)
    }
  }

  return (
    <section className="kartu p-6">
      <h2 className="text-xl font-bold">Laporan bulanan</h2>
      <p className="mt-1 text-sm text-stone-500">Unduh CSV untuk dibuka di Excel atau Google Sheets.</p>

      <label className="mt-5 block text-sm font-medium text-stone-600" htmlFor="bulan-laporan">Bulan (donasi & permintaan)</label>
      <select id="bulan-laporan" className="input-dasar mt-1.5" value={bulan} onChange={(e) => setBulan(e.target.value)}>
        <option value="">Semua waktu</option>
        {opsiBulan(12).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>

      <ul className="mt-5 space-y-2.5">
        {LAPORAN.map((l) => (
          <li key={l.kunci} className="flex items-center gap-3 rounded-xl bg-stone-50 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{l.label}</p>
              <p className="truncate text-sm text-stone-500">{l.ket}</p>
            </div>
            <button onClick={() => unduh(l)} disabled={sedang !== null} className="tombol-garis px-4 py-2 text-sm">
              <Icon name={sedang === l.kunci ? 'refresh' : 'download'} className={`size-4 ${sedang === l.kunci ? 'animate-spin' : ''}`} />
              CSV
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
