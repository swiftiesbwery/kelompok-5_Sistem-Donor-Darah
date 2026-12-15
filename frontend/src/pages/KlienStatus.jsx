import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { api } from '../lib/api.js'
import { formatJam, formatTanggal, formatTanggalJam } from '../lib/format.js'
import Badge, { GolonganChip, UrgentBadge } from '../components/Badge.jsx'
import StatusStepper from '../components/StatusStepper.jsx'
import Icon from '../components/Icon.jsx'
import { ErrorAlert, Kosong, Loading } from '../components/StateViews.jsx'

const INTERVAL_MS = 15000 // status diperbarui otomatis, petugas bisa memproses kapan saja

const FILTER = [
  { nilai: 'SEMUA', label: 'Semua', cocok: () => true },
  { nilai: 'AKTIF', label: 'Sedang diproses', cocok: (p) => ['DIAJUKAN', 'DIVERIFIKASI'].includes(p.status) },
  { nilai: 'DIPENUHI', label: 'Dipenuhi / Selesai', cocok: (p) => ['DIPENUHI', 'SELESAI'].includes(p.status) },
  { nilai: 'DITOLAK', label: 'Ditolak', cocok: (p) => p.status === 'DITOLAK' },
]

/** Keterangan singkat untuk klien di tiap status */
const PENJELASAN = {
  DIAJUKAN: 'Menunggu diperiksa petugas UDD.',
  DIVERIFIKASI: 'Data sudah diperiksa, petugas sedang menyiapkan kantong darah.',
  DIPENUHI: 'Kantong darah sudah dialokasikan dan siap diambil / dikirim ke rumah sakit.',
  SELESAI: 'Kantong darah sudah diserahkan ke rumah sakit.',
  DITOLAK: 'Permintaan tidak dapat dipenuhi.',
}

/** /klien/status — status semua permintaan milik klien */
export default function KlienStatus() {
  const { state } = useLocation()
  const [daftar, setDaftar] = useState(null)
  const [error, setError] = useState(null)
  const [filter, setFilter] = useState('SEMUA')
  const [diperbarui, setDiperbarui] = useState(null)

  useEffect(() => {
    let aktif = true
    async function muat() {
      try {
        const data = await api('/klien/permintaan')
        if (aktif) {
          setDaftar(data)
          setError(null)
          setDiperbarui(new Date())
        }
      } catch (e) {
        if (aktif) setError(e)
      }
    }
    muat()
    const timer = setInterval(muat, INTERVAL_MS)
    return () => {
      aktif = false
      clearInterval(timer)
    }
  }, [])

  if (!daftar && error) return <ErrorAlert error={error} onRetry={() => window.location.reload()} />
  if (!daftar) return <Loading teks="Memuat status permintaan..." className="py-40" />

  const pilihan = FILTER.find((f) => f.nilai === filter)
  const tampil = daftar.filter(pilihan.cocok)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Status permintaan</h1>
          <p className="mt-2 text-stone-600">
            {diperbarui && `Diperbarui otomatis · ${formatJam(diperbarui)}`}
            {error && ' · gagal memperbarui, mencoba lagi…'}
          </p>
        </div>
        <Link to="/klien/ajukan" className="tombol-utama">
          <Icon name="plus" className="size-4" /> Ajukan Permintaan
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTER.map((f) => {
          const jumlah = daftar.filter(f.cocok).length
          return (
            <button
              key={f.nilai}
              onClick={() => setFilter(f.nilai)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                filter === f.nilai ? 'bg-darah-700 text-white' : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-darah-50'
              }`}
            >
              {f.label} ({jumlah})
            </button>
          )
        })}
      </div>

      {tampil.length === 0 ? (
        <div className="kartu">
          <Kosong
            judul={daftar.length === 0 ? 'Belum ada permintaan' : 'Tidak ada permintaan di filter ini'}
            teks={daftar.length === 0 ? 'Permintaan yang Anda ajukan akan muncul di sini beserta statusnya.' : undefined}
            aksi={daftar.length === 0 && <Link to="/klien/ajukan" className="tombol-utama">Ajukan Permintaan</Link>}
          />
        </div>
      ) : (
        <ul className="space-y-4">
          {tampil.map((p) => {
            const terakhir = p.riwayat.at(-1)
            return (
              <li key={p.id} className={`kartu overflow-hidden ${state?.baru === p.id ? 'ring-2 ring-darah-400' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-4 p-6 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xl font-bold tracking-wide text-darah-700">{p.kode}</span>
                      <Badge status={p.status} />
                      {p.urgent && <UrgentBadge />}
                      {state?.baru === p.id && <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-bold text-green-800">Baru</span>}
                    </div>
                    <p className="mt-1 text-sm text-stone-500">
                      Diajukan {formatTanggalJam(p.createdAt)} · {p.rumahSakit.nama} · dibutuhkan sebelum {formatTanggal(p.dibutuhkanSebelum)}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {p.kebutuhan.map((k) => (
                      <GolonganChip key={k.golonganId} kode={k.golongan} jumlah={k.jumlah} />
                    ))}
                  </div>
                </div>

                <StatusStepper status={p.status} ditolakDari={p.ditolakDari} className="border-y border-darah-100/70 bg-darah-50/30 px-6 py-4" />

                <div className="flex flex-wrap items-center justify-between gap-2 px-6 py-4 text-sm">
                  <p className={p.status === 'DITOLAK' ? 'font-semibold text-darah-700' : 'text-stone-700'}>
                    {PENJELASAN[p.status]}
                    {p.status === 'DITOLAK' && p.alasanTolak && <span className="font-normal"> Alasan: {p.alasanTolak}</span>}
                  </p>
                  {terakhir && <p className="text-stone-500">Pembaruan terakhir {formatTanggalJam(terakhir.createdAt)}</p>}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
