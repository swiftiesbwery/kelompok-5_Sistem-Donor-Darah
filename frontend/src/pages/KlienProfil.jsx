import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { api } from '../lib/api.js'
import { formatTanggalPanjang, sapaan } from '../lib/format.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { HeroLatar, IlustrasiDarah } from '../components/Hero.jsx'
import Field, { kelasInput } from '../components/Field.jsx'
import Icon from '../components/Icon.jsx'
import { ErrorAlert, Loading } from '../components/StateViews.jsx'

const AKTIF = ['DIAJUKAN', 'DIVERIFIKASI']

/** /klien — beranda klien: sapaan + ringkasan permintaan + profil (data isi otomatis formulir) */
export default function KlienProfil() {
  const { klien, perbaruiPengguna } = useAuth()
  const toast = useToast()
  const [profil, setProfil] = useState(null)
  const [permintaan, setPermintaan] = useState([])
  const [rumahSakit, setRumahSakit] = useState([])
  const [error, setError] = useState(null)
  const [form, setForm] = useState(null) // null = mode lihat, objek = mode ubah
  const [errors, setErrors] = useState({})
  const [menyimpan, setMenyimpan] = useState(false)

  useEffect(() => {
    Promise.all([api('/klien/profil'), api('/klien/permintaan'), api('/rumah-sakit')])
      .then(([p, daftar, rs]) => {
        setProfil(p)
        setPermintaan(daftar)
        setRumahSakit(rs)
        perbaruiPengguna(p) // samakan nama/rumah sakit di sidebar dengan data terbaru
      })
      .catch(setError)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (error) return <ErrorAlert error={error} onRetry={() => window.location.reload()} />
  if (!profil) return <Loading teks="Memuat profil..." className="py-40" />

  const jumlahAktif = permintaan.filter((p) => AKTIF.includes(p.status)).length
  const jumlahDipenuhi = permintaan.filter((p) => ['DIPENUHI', 'SELESAI'].includes(p.status)).length

  function mulaiUbah() {
    setErrors({})
    setForm({ nama: profil.nama, telepon: profil.telepon, rumahSakitId: String(profil.rumahSakit.id) })
  }

  async function simpan(e) {
    e.preventDefault()
    setMenyimpan(true)
    setErrors({})
    try {
      const hasil = await api('/klien/profil', {
        method: 'PUT',
        body: { ...form, rumahSakitId: form.rumahSakitId ? Number(form.rumahSakitId) : undefined },
      })
      setProfil(hasil.data)
      perbaruiPengguna(hasil.data)
      setForm(null)
      toast(hasil.message)
    } catch (err) {
      setErrors({ ...err.errors, umum: Object.keys(err.errors ?? {}).length ? '' : err.message })
    } finally {
      setMenyimpan(false)
    }
  }

  return (
    <div className="space-y-6">
      <HeroLatar>
        <div className="flex items-center justify-between gap-6 px-8 py-8 sm:px-10">
          <div>
            <p className="text-white/80">{formatTanggalPanjang()}</p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              {sapaan()}, {(klien?.nama ?? profil.nama).split(' ')[0]}
            </h1>
            <p className="mt-3 text-lg text-white/90">
              Anda punya <b>{jumlahAktif} permintaan aktif</b> dan <b>{jumlahDipenuhi} permintaan</b> yang sudah dipenuhi.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/klien/ajukan" className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-semibold text-darah-700 hover:bg-darah-50">
                <Icon name="plus" className="size-4" /> Ajukan Permintaan
              </Link>
              <Link to="/klien/status" className="inline-flex items-center gap-2 rounded-xl border border-white/50 px-5 py-2.5 font-semibold text-white hover:bg-white/10">
                Lihat Status Permintaan
              </Link>
            </div>
          </div>
          <IlustrasiDarah className="hidden w-[360px] shrink-0 lg:block" />
        </div>
      </HeroLatar>

      <section className="kartu p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">Profil</h2>
            <p className="text-sm text-stone-500">Data ini otomatis mengisi formulir permintaan darah Anda.</p>
          </div>
          {!form && (
            <button onClick={mulaiUbah} className="tombol-garis">
              <Icon name="pencil" className="size-4" /> Ubah profil
            </button>
          )}
        </div>

        {form ? (
          <form onSubmit={simpan} noValidate className="space-y-5">
            {errors.umum && <ErrorAlert error={errors.umum} />}
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nama pemohon" error={errors.nama} hint="Nama Anda atau nama instansi (misal: Bank Darah RS ...)">
                <input className={kelasInput(errors.nama)} value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} />
              </Field>
              <Field label="Nomor kontak" error={errors.telepon}>
                <input className={kelasInput(errors.telepon)} value={form.telepon} inputMode="tel" onChange={(e) => setForm({ ...form, telepon: e.target.value })} />
              </Field>
              <Field label="Rumah sakit tujuan" error={errors.rumahSakitId}>
                <select className={kelasInput(errors.rumahSakitId)} value={form.rumahSakitId} onChange={(e) => setForm({ ...form, rumahSakitId: e.target.value })}>
                  <option value="">Pilih rumah sakit</option>
                  {rumahSakit.map((rs) => (
                    <option key={rs.id} value={rs.id}>
                      {rs.nama}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Email (untuk masuk)">
                <input className={`${kelasInput()} bg-stone-50 text-stone-500`} value={profil.email} disabled />
              </Field>
            </div>
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => setForm(null)} className="tombol-garis border-stone-300 text-stone-700 hover:bg-stone-50">
                Batal
              </button>
              <button type="submit" className="tombol-utama px-7" disabled={menyimpan}>
                {menyimpan ? 'Menyimpan...' : 'Simpan Profil'}
              </button>
            </div>
          </form>
        ) : (
          <dl className="grid gap-3 sm:grid-cols-2">
            {[
              ['user', 'Nama pemohon', profil.nama],
              ['phone', 'Nomor kontak', profil.telepon],
              ['box', 'Rumah sakit tujuan', [profil.rumahSakit.nama, profil.rumahSakit.alamat].filter(Boolean).join(' · ')],
              ['inbox', 'Email', profil.email],
            ].map(([ikon, label, nilai]) => (
              <div key={label} className="flex items-center gap-3 rounded-xl bg-darah-50/50 px-4 py-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-darah-700">
                  <Icon name={ikon} className="size-5" />
                </span>
                <div className="min-w-0">
                  <dt className="text-[13px] font-semibold text-stone-500">{label}</dt>
                  <dd className="truncate font-semibold">{nilai}</dd>
                </div>
              </div>
            ))}
          </dl>
        )}
      </section>
    </div>
  )
}
