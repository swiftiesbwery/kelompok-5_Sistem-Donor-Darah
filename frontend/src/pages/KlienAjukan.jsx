import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { api } from '../lib/api.js'
import { useToast } from '../context/ToastContext.jsx'
import PermintaanForm from '../components/PermintaanForm.jsx'
import { ErrorAlert, Loading } from '../components/StateViews.jsx'

/** /klien/ajukan — formulir sama seperti petugas, data pemohon terisi otomatis dari profil */
export default function KlienAjukan() {
  const navigate = useNavigate()
  const toast = useToast()
  const [profil, setProfil] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    api('/klien/profil').then(setProfil).catch(setError)
  }, [])

  async function simpan(payload) {
    const hasil = await api('/klien/permintaan', { method: 'POST', body: payload })
    toast(hasil.message)
    navigate('/klien/status', { state: { baru: hasil.data.id } })
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link to="/klien" className="font-semibold text-darah-700 hover:underline">‹ Kembali</Link>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">Ajukan permintaan</h1>
        <p className="mt-2 text-stone-600">
          Nama, kontak, dan rumah sakit diambil dari profil Anda. Cukup tentukan urgent atau tidak, golongan darah, dan jumlah kantong.
        </p>
      </div>
      {error ? (
        <ErrorAlert error={error} onRetry={() => window.location.reload()} />
      ) : !profil ? (
        <Loading teks="Memuat profil..." />
      ) : (
        <PermintaanForm profil={profil} onSubmit={simpan} labelSubmit="Kirim Permintaan" onBatal={() => navigate(-1)} />
      )}
    </div>
  )
}
