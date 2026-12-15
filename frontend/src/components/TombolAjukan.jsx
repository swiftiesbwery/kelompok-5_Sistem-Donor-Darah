import { useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import Modal from './Modal.jsx'
import Icon from './Icon.jsx'

export const PESAN_PERLU_LOGIN = 'Anda perlu login/masuk terlebih dahulu'

/**
 * Tombol "Ajukan Permintaan" di halaman publik.
 * - Klien sudah login  -> langsung ke formulir klien (/klien/ajukan)
 * - Petugas sudah login -> ke formulir petugas (/permintaan/baru)
 * - Belum login         -> muncul notifikasi "Anda perlu login/masuk terlebih dahulu"
 */
export default function TombolAjukan({ className = '', children = 'Ajukan Permintaan' }) {
  const { klien, petugas } = useAuth()
  const navigate = useNavigate()
  const [notifTerbuka, setNotifTerbuka] = useState(false)

  function klik() {
    if (klien) return navigate('/klien/ajukan')
    if (petugas) return navigate('/permintaan/baru')
    setNotifTerbuka(true)
  }

  const keMasuk = () => navigate('/masuk', { state: { dari: '/klien/ajukan', pesan: PESAN_PERLU_LOGIN } })

  return (
    <>
      <button type="button" onClick={klik} className={className}>
        {children}
      </button>

      {/* Portal ke <body>: tombol ini ada di dalam elemen ber-transform (paralaks), yang membuat posisi fixed melenceng.
          Pembungkus z-[70] menaruh notifikasi di atas navbar beranda (z-50) dan bilah progres (z-60). */}
      {createPortal(
        <div className="relative z-[70]">
        <Modal terbuka={notifTerbuka} onTutup={() => setNotifTerbuka(false)} judul="Masuk terlebih dahulu">
          <div className="flex items-start gap-3 rounded-2xl border border-darah-200 bg-darah-50 p-4 text-darah-900" role="alert">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-darah-100 text-darah-700">
              <Icon name="alert" className="size-5" />
            </span>
            <div>
              <p className="font-bold">{PESAN_PERLU_LOGIN}</p>
              <p className="mt-1 text-sm leading-relaxed text-stone-600">
                Permintaan darah hanya bisa diajukan dari akun klien. Setelah masuk, nama, kontak, dan rumah sakit Anda terisi otomatis.
              </p>
            </div>
          </div>
          <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setNotifTerbuka(false)} className="tombol-garis border-stone-300 text-stone-700 hover:bg-stone-50">
              Nanti saja
            </button>
            <button type="button" onClick={keMasuk} className="tombol-utama px-6" autoFocus>
              Masuk sekarang
            </button>
          </div>
        </Modal>
        </div>,
        document.body,
      )}
    </>
  )
}
