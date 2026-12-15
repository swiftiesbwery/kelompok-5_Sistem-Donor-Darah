import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api, unduhCsv } from '../lib/api.js'
import { formatTanggal } from '../lib/format.js'
import { STATUS_KANTONG } from '../lib/status.js'
import { useToast } from '../context/ToastContext.jsx'
import Badge from '../components/Badge.jsx'
import KantongKaca from '../components/KantongKaca.jsx'
import Icon from '../components/Icon.jsx'
import Pagination from '../components/Pagination.jsx'
import { ErrorAlert, Kosong, Loading } from '../components/StateViews.jsx'

export default function StokKantong() {
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const filter = {
    q: params.get('q') ?? '',
    golonganId: params.get('golonganId') ?? '',
    // SEMUA = tanpa filter status. Dibuka dari QR label (ada ?q=) otomatis menampilkan semua status.
    status: params.get('status') ?? (params.get('q') ? 'SEMUA' : 'TERSEDIA'),
    sort: params.get('sort') ?? 'kedaluwarsa',
    page: Number(params.get('page') ?? 1),
  }
  const [stok, setStok] = useState([])
  const [hasil, setHasil] = useState(null)
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState(null)
  const [kataKunci, setKataKunci] = useState(filter.q)
  const [versi, setVersi] = useState(0)
  const [terpilih, setTerpilih] = useState([]) // id kantong yang dipilih untuk dicetak labelnya
  const [mengunduh, setMengunduh] = useState(false)
  const paramApi = { ...filter, status: filter.status === 'SEMUA' ? '' : filter.status }

  function setFilter(perubahan) {
    const baru = { ...filter, page: 1, ...perubahan }
    setParams(Object.fromEntries(Object.entries(baru).filter(([k, v]) => v !== '' && !(k === 'page' && v === 1))))
  }

  useEffect(() => {
    api('/golongan').then(setStok).catch(() => {})
  }, [versi])

  useEffect(() => {
    if (kataKunci === filter.q) return
    const t = setTimeout(() => setFilter({ q: kataKunci.trim() }), 400)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kataKunci])

  const queryString = params.toString()
  useEffect(() => {
    let aktif = true
    setMemuat(true)
    api('/kantong', { params: { ...paramApi, limit: 10 } })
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString, versi])

  const MAKS_LABEL = 100
  const idHalaman = hasil?.data.map((k) => k.id) ?? []
  const semuaHalamanDipilih = idHalaman.length > 0 && idHalaman.every((id) => terpilih.includes(id))

  function pilih(id) {
    setTerpilih((lama) => (lama.includes(id) ? lama.filter((x) => x !== id) : lama.length >= MAKS_LABEL ? lama : [...lama, id]))
  }
  function pilihHalaman() {
    setTerpilih((lama) => (semuaHalamanDipilih ? lama.filter((id) => !idHalaman.includes(id)) : [...new Set([...lama, ...idHalaman])].slice(0, MAKS_LABEL)))
  }

  async function unduh() {
    setMengunduh(true)
    try {
      const { sort, page, ...saring } = paramApi // CSV memuat semua hasil filter, bukan hanya satu halaman
      const nama = await unduhCsv('/laporan/stok.csv', saring)
      toast(`${nama} berhasil diunduh`)
    } catch (e) {
      toast(e.message, 'error')
    } finally {
      setMengunduh(false)
    }
  }

  async function musnahkan(k) {
    try {
      const res = await api(`/kantong/${k.id}/musnahkan`, { method: 'POST' })
      toast(`${k.kode}: ${res.message}`)
      setVersi((v) => v + 1)
    } catch (e) {
      toast(e.message, 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Stok Kantong</h1>
          <p className="mt-2 text-stone-500">Setiap kantong berasal dari satu donasi. Stok = kantong tersedia yang belum kedaluwarsa.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button onClick={unduh} disabled={mengunduh} className="tombol-garis px-5 py-3">
            <Icon name="download" className="size-5" /> Unduh CSV
          </button>
          {terpilih.length > 0 ? (
            <Link to={`/stok/label?ids=${terpilih.join(',')}`} className="tombol-garis px-5 py-3">
              <Icon name="printer" className="size-5" /> Cetak label ({terpilih.length})
            </Link>
          ) : (
            <button disabled title="Centang kantong di tabel terlebih dahulu" className="tombol-garis px-5 py-3">
              <Icon name="printer" className="size-5" /> Cetak label
            </button>
          )}
          <Link to="/donasi/baru" className="tombol-utama px-6 py-3"><Icon name="plus" className="size-5" /> Catat Donasi</Link>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3 lg:grid-cols-8">
        {stok.map((g, i) => {
          const aktif = String(g.id) === filter.golonganId
          return (
            <button
              key={g.id}
              onClick={() => setFilter({ golonganId: aktif ? '' : String(g.id) })}
              className={`kartu flex flex-col items-center gap-1 px-2 pt-5 pb-3.5 transition hover:bg-darah-50 ${aktif ? 'ring-2 ring-darah-500' : ''}`}
            >
              <div className="ayun-kantong origin-top" style={{ animationDelay: `${i * -0.8}s` }}>
                <KantongKaca kode={g.kode} stok={g.stok} status={g.status} ukuran="kecil" />
              </div>
              <span className="font-display mt-1 text-[26px] leading-none font-extrabold text-darah-700">{g.stok}</span>
              <span className="text-xs text-stone-500">min. {g.stokMinimum}</span>
            </button>
          )
        })}
      </div>

      <section className="kartu overflow-hidden">
        <div className="grid gap-4 border-b border-stone-200 p-6 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="relative">
            <Icon name="search" className="absolute top-1/2 left-4 size-5 -translate-y-1/2 text-stone-400" />
            <input className="input-dasar pl-12" placeholder="Kode kantong atau nama pendonor" value={kataKunci} onChange={(e) => setKataKunci(e.target.value)} />
          </div>
          <select className="input-dasar" value={filter.golonganId} onChange={(e) => setFilter({ golonganId: e.target.value })}>
            <option value="">Semua golongan</option>
            {stok.map((g) => <option key={g.id} value={g.id}>{g.kode}</option>)}
          </select>
          <select className="input-dasar" value={filter.status} onChange={(e) => setFilter({ status: e.target.value })}>
            <option value="SEMUA">Semua status</option>
            {Object.entries(STATUS_KANTONG).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <select className="input-dasar" value={filter.sort} onChange={(e) => setFilter({ sort: e.target.value })}>
            <option value="kedaluwarsa">Kedaluwarsa terdekat</option>
            <option value="terbaru">Diambil terbaru</option>
          </select>
        </div>

        {error ? (
          <ErrorAlert error={error} className="m-6" onRetry={() => setVersi((v) => v + 1)} />
        ) : memuat && !hasil ? (
          <Loading />
        ) : hasil.data.length === 0 ? (
          <Kosong judul="Tidak ada kantong" teks="Tidak ada kantong yang cocok dengan filter ini." />
        ) : (
          <div className={`overflow-x-auto px-6 ${memuat ? 'opacity-50' : ''}`}>
            <table className="w-full min-w-[900px] text-left">
              <thead>
                <tr className="border-b border-stone-200 text-xs font-semibold tracking-wider text-stone-500 uppercase">
                  <th className="w-8 px-2 py-4">
                    <input type="checkbox" checked={semuaHalamanDipilih} onChange={pilihHalaman} aria-label="Pilih semua kantong di halaman ini" className="size-4 accent-darah-600" />
                  </th>
                  <th className="px-2 py-4">Kode</th>
                  <th className="px-2 py-4">Golongan</th>
                  <th className="px-2 py-4">Pendonor</th>
                  <th className="px-2 py-4">Diambil</th>
                  <th className="px-2 py-4">Kedaluwarsa</th>
                  <th className="px-2 py-4">Status</th>
                  <th className="px-2 py-4"></th>
                </tr>
              </thead>
              <tbody>
                {hasil.data.map((k) => (
                  <tr key={k.id} className="border-b border-stone-100 transition last:border-0 hover:bg-stone-50">
                    <td className="px-2 py-3.5">
                      <input type="checkbox" checked={terpilih.includes(k.id)} onChange={() => pilih(k.id)} aria-label={`Pilih ${k.kode}`} className="size-4 accent-darah-600" />
                    </td>
                    <td className="px-2 py-3.5 font-bold">{k.kode}</td>
                    <td className="px-2 py-3.5">
                      <span className="rounded-lg bg-darah-100 px-2 py-1 text-sm font-bold text-darah-700">{k.golongan}</span>{' '}
                      <span className="text-sm text-stone-500">{k.volumeMl} ml</span>
                    </td>
                    <td className="px-2 py-3.5 text-stone-700">{k.pendonor}</td>
                    <td className="px-2 py-3.5 text-stone-500">{formatTanggal(k.tanggalAmbil)}</td>
                    <td className="px-2 py-3.5 text-stone-700">
                      {formatTanggal(k.tanggalKedaluwarsa)}
                      {k.status === 'TERSEDIA' && (
                        <span className={`ml-2 text-sm font-semibold ${k.sisaHari <= 3 ? 'text-darah-600' : k.sisaHari <= 7 ? 'text-amber-700' : 'text-stone-500'}`}>({k.sisaHari} hari)</span>
                      )}
                    </td>
                    <td className="px-2 py-3.5"><Badge jenis="kantong" status={k.status} /></td>
                    <td className="space-x-3 px-2 py-3.5 text-right">
                      <Link to={`/stok/label?ids=${k.id}`} className="text-sm font-semibold text-stone-500 hover:text-darah-700 hover:underline">Label</Link>
                      {k.permintaan && <Link to={`/permintaan/${k.permintaan.id}`} className="text-sm font-semibold text-darah-700 hover:underline">{k.permintaan.kode}</Link>}
                      {k.status === 'KEDALUWARSA' && (
                        <button onClick={() => musnahkan(k)} className="text-sm font-semibold text-darah-700 hover:underline">Musnahkan</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!error && hasil && <Pagination meta={hasil.meta} onChange={(page) => setFilter({ page })} satuan="kantong" />}
      </section>
    </div>
  )
}