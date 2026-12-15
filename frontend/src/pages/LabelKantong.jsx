import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { api } from '../lib/api.js'
import { formatTanggal } from '../lib/format.js'
import Icon from '../components/Icon.jsx'
import QrKode from '../components/QrKode.jsx'
import { ErrorAlert, Kosong, Loading } from '../components/StateViews.jsx'

/**
 * Label kantong siap cetak: /stok/label?ids=1,2,3
 * QR berisi alamat halaman stok yang langsung mencari kode kantong tersebut,
 * jadi bisa di-scan dengan kamera HP atau scanner QR (petugas harus sudah login).
 */
export default function LabelKantong() {
  const [params] = useSearchParams()
  const ids = params.get('ids') ?? ''
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const [versi, setVersi] = useState(0)

  useEffect(() => {
    if (!ids) return
    let aktif = true
    setData(null)
    api('/kantong/label', { params: { ids } })
      .then((d) => {
        if (aktif) {
          setData(d.data)
          setError(null)
        }
      })
      .catch((e) => aktif && setError(e))
    return () => {
      aktif = false
    }
  }, [ids, versi])

  const tautanScan = (kode) => `${window.location.origin}/stok?q=${kode}&status=SEMUA`

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <Link to="/stok" className="text-sm font-semibold text-darah-700 hover:underline">← Kembali ke stok</Link>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Label kantong</h1>
          <p className="mt-2 text-stone-500">Cetak lalu tempel di kantong. Scan QR untuk membuka datanya di halaman stok.</p>
        </div>
        <button onClick={() => window.print()} disabled={!data?.length} className="tombol-utama px-6 py-3">
          <Icon name="printer" className="size-5" /> Cetak {data?.length ? `(${data.length})` : ''}
        </button>
      </div>

      {!ids ? (
        <Kosong judul="Belum ada kantong dipilih" teks="Pilih kantong di halaman stok, lalu klik Cetak label." aksi={<Link to="/stok" className="tombol-garis">Ke Stok Kantong</Link>} />
      ) : error ? (
        <ErrorAlert error={error} onRetry={() => setVersi((v) => v + 1)} />
      ) : !data ? (
        <Loading teks="Menyiapkan label..." />
      ) : data.length === 0 ? (
        <Kosong judul="Kantong tidak ditemukan" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 print:grid-cols-2 print:gap-3">
          {data.map((k) => (
            <article key={k.id} className="flex items-center gap-4 rounded-xl border-2 border-dashed border-stone-300 bg-white p-4 break-inside-avoid print:border-stone-500">
              <QrKode teks={tautanScan(k.kode)} className="size-24" />
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold tracking-widest text-darah-700 uppercase">DarahKita · UDD</p>
                <p className="font-display text-4xl leading-none font-extrabold text-darah-700">{k.golongan}</p>
                <p className="mt-1 text-lg font-bold tracking-wide">{k.kode}</p>
                <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-2 text-[13px] leading-snug text-stone-700">
                  <dt className="text-stone-500">Volume</dt><dd>{k.volumeMl} ml</dd>
                  <dt className="text-stone-500">Diambil</dt><dd>{formatTanggal(k.tanggalAmbil)}</dd>
                  <dt className="text-stone-500">Kedaluwarsa</dt><dd className="font-bold">{formatTanggal(k.tanggalKedaluwarsa)}</dd>
                </dl>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
