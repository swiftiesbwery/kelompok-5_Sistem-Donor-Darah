import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../lib/api.js'
import { formatJam, formatTanggalPanjang, sapaan } from '../lib/format.js'
import { STATUS_PERMINTAAN } from '../lib/status.js'
import { useAuth } from '../context/AuthContext.jsx'
import Badge, { GolonganChip, UrgentBadge } from '../components/Badge.jsx'
import KantongKaca from '../components/KantongKaca.jsx'
import StatCard from '../components/StatCard.jsx'
import TrenBulanan from '../components/TrenBulanan.jsx'
import UnduhLaporan from '../components/UnduhLaporan.jsx'
import { HeroLatar, IlustrasiDarah } from '../components/Hero.jsx'
import { ErrorAlert, Kosong, Loading } from '../components/StateViews.jsx'

const INTERVAL_MS = 10000 // dashboard diperbarui otomatis tiap 10 detik

export default function Dashboard() {
  const { petugas } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [memuat, setMemuat] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let aktif = true

    async function muat() {
      try {
        const hasil = await api('/dashboard')
        if (aktif) {
          setData(hasil)
          setError(null)
        }
      } catch (e) {
        if (aktif) setError(e)
      } finally {
        if (aktif) setMemuat(false)
      }
    }

    muat()
    const timer = setInterval(muat, INTERVAL_MS)
    return () => {
      aktif = false
      clearInterval(timer) // hentikan polling saat pindah halaman
    }
  }, [])

  if (memuat) return <Loading teks="Memuat dashboard..." className="py-40" />
  if (!data) return <ErrorAlert error={error} onRetry={() => window.location.reload()} />

  const { kartu } = data
  const namaDepan = petugas?.nama.split(' ')[0]
  const maksStatus = Math.max(1, ...data.perStatus.items.map((i) => i.jumlah))

  return (
    <div className="space-y-6">
      {/* ===== Banner sapaan (sama dengan beranda klien) ===== */}
      <HeroLatar>
        <div className="flex items-center justify-between gap-6 px-8 py-8 sm:px-10">
          <div className="min-w-0">
            <p className="text-white/80">{formatTanggalPanjang(data.diperbaruiPada)}</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              {sapaan()}, {namaDepan}
            </h1>
            <p className="mt-3 text-lg text-white/90">
              Ada <b>{kartu.permintaanAktif} permintaan aktif</b> dan <b>{kartu.golonganMenipis} golongan</b> dengan stok menipis hari ini.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/15 px-4 py-1.5 text-sm font-medium">
              <span className={`size-2 rounded-full ${error ? 'bg-amber-300' : 'animate-pulse bg-green-400'}`} />
              {error ? 'Gagal memperbarui, mencoba lagi…' : `Diperbarui otomatis tiap 10 detik · ${formatJam(data.diperbaruiPada)}`}
            </p>
          </div>
          <IlustrasiDarah className="hidden w-[360px] shrink-0 lg:block" />
        </div>
      </HeroLatar>

      {/* ===== Empat kartu angka ===== */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="box" warna="merah" judul="Total stok kantong" nilai={kartu.totalStok} keterangan={`Dari ${kartu.jumlahGolongan} golongan darah`} />
        <StatCard icon="permintaan" warna="biru" judul="Permintaan aktif" nilai={kartu.permintaanAktif} keterangan="Diajukan dan Diverifikasi" />
        <StatCard icon="clock" warna="kuning" judul="Hampir kedaluwarsa" nilai={kartu.hampirKedaluwarsa} keterangan={`Dalam ${kartu.ambangHampirKedaluwarsaHari} hari ke depan`} />
        <StatCard icon="users" warna="hijau" judul="Donasi bulan ini" nilai={kartu.donasiBulanIni} keterangan="Kantong baru dari pendonor" />
      </div>

      {/* ===== Stok per golongan (poster) ===== */}
      <section className="kartu p-6 sm:p-7">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Stok per golongan</h2>
            <Link to="/stok" className="mt-1 inline-block text-sm text-stone-500 hover:text-darah-700">Kantong belum kedaluwarsa</Link>
          </div>
          <div className="rounded-xl border border-darah-200 bg-darah-50 px-5 py-2 text-center">
            <p className="font-display text-3xl leading-none font-extrabold text-darah-700">{kartu.totalStok}</p>
            <p className="mt-1 text-xs font-medium text-stone-500">Kantong tersedia</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-x-2 gap-y-7 lg:grid-cols-8">
          {data.stokPerGolongan.map((g, i) => (
            <Link
              to={`/stok?golonganId=${g.id}`}
              key={g.id}
              className="flex flex-col items-center transition duration-200 hover:-translate-y-1.5"
            >
              {/* bungkus terpisah supaya efek hover tidak bentrok dengan ayunan kantong */}
              <div className="ayun-kantong origin-top" style={{ animationDelay: `${i * -0.8}s` }}>
                <KantongKaca kode={g.kode} stok={g.stok} status={g.status} />
              </div>
              <span className="font-display mt-2 text-2xl leading-none font-extrabold">{g.stok}</span>
              <span className="sr-only">Golongan {g.kode}, {g.status === 'AMAN' ? 'aman' : g.status === 'KOSONG' ? 'kosong' : 'menipis'}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ===== Tren bulanan + unduh laporan ===== */}
      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        <TrenBulanan />
        <UnduhLaporan />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.55fr_1fr]">
        {/* ===== Permintaan terbaru ===== */}
        <section className="kartu p-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xl font-bold">Permintaan terbaru</h2>
            <Link to="/permintaan" className="font-semibold text-darah-700 hover:underline">Lihat semua</Link>
          </div>
          {data.permintaanTerbaru.length === 0 ? (
            <Kosong judul="Belum ada permintaan" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left">
                <thead>
                  <tr className="border-b border-stone-200 text-xs font-semibold tracking-wider text-stone-500 uppercase">
                    <th className="px-2 py-3">Kode</th>
                    <th className="px-2 py-3">Pemohon</th>
                    <th className="px-2 py-3">Kebutuhan</th>
                    <th className="px-2 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.permintaanTerbaru.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => navigate(`/permintaan/${p.id}`)}
                      className={`cursor-pointer border-b border-stone-100 transition last:border-0 hover:bg-darah-50/60 ${p.urgent ? 'bg-darah-50/60' : ''}`}
                    >
                      <td className="px-2 py-4 font-bold text-darah-700">
                        {p.kode}
                        {p.urgent && <UrgentBadge className="mt-1 flex w-fit" />}
                      </td>
                      <td className="px-2 py-4 text-stone-700">{p.namaPemohon}</td>
                      <td className="px-2 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {p.kebutuhan.map((k) => <GolonganChip key={k.golonganId} kode={k.golongan} jumlah={k.jumlah} />)}
                        </div>
                      </td>
                      <td className="px-2 py-4"><Badge status={p.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-6">
          {/* ===== Per status (batang mendatar) ===== */}
          <section className="kartu p-6">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-lg font-bold">Per status</h2>
              <span className="text-sm text-stone-500">{data.perStatus.total} permintaan</span>
            </div>
            <ul className="space-y-3.5">
              {data.perStatus.items.map((i) => {
                const lebar = i.jumlah > 0 ? Math.max(4, (i.jumlah / maksStatus) * 100) : 0
                return (
                  <li key={i.status}>
                    <Link to={`/permintaan?status=${i.status}`} className="grid grid-cols-[96px_1fr_36px] items-center gap-3 text-stone-700 hover:text-darah-700">
                      <span className="text-[15px]">{i.label}</span>
                      <span className="block h-2.5 rounded-full bg-stone-100">
                        <span
                          className="block h-full rounded-full transition-[width] duration-700"
                          style={{ width: `${lebar}%`, background: STATUS_PERMINTAAN[i.status].warna }}
                        />
                      </span>
                      <span className="font-display text-right text-xl leading-none font-extrabold text-tinta">{i.jumlah}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>

          {/* ===== Hampir kedaluwarsa ===== */}
          <section className="kartu p-6">
            <h2 className="mb-4 text-lg font-bold">Hampir kedaluwarsa</h2>
            {data.hampirKedaluwarsa.length === 0 ? (
              <Kosong judul="Aman" teks="Tidak ada kantong yang kedaluwarsa dalam 7 hari." className="py-6" />
            ) : (
              <ul className="space-y-2">
                {data.hampirKedaluwarsa.map((k) => (
                  <li key={k.id} className="flex items-center gap-4 rounded-xl bg-stone-50 px-4 py-3">
                    <span className="rounded-lg bg-darah-100 px-2 py-1 text-sm font-bold text-darah-700">{k.golongan}</span>
                    <span className="flex-1 font-medium text-stone-700">{k.kode}</span>
                    <span className={`text-sm font-bold ${k.sisaHari <= 3 ? 'text-darah-600' : 'text-amber-700'}`}>{k.sisaHari} hari</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}