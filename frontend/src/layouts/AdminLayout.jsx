import { useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import Icon from '../components/Icon.jsx'
import LatarSel from '../components/LatarSel.jsx'
import Logo from '../components/Logo.jsx'
import NotifUrgent from '../components/NotifUrgent.jsx'
import { inisial } from '../lib/format.js'

const MENU = [
  { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
  { to: '/permintaan', label: 'Permintaan', icon: 'permintaan' },
  { to: '/stok', label: 'Stok Kantong', icon: 'box' },
  { to: '/pendonor', label: 'Pendonor', icon: 'users' },
  { to: '/donasi/baru', label: 'Catat Donasi', icon: 'plus' },
]

function Sidebar({ onNavigasi }) {
  const { petugas, logout } = useAuth()
  return (
    <div className="flex h-full flex-col px-5 py-7">
      <div className="px-2">
        <Logo to="/dashboard" />
      </div>

      <nav className="mt-9 space-y-1.5">
        {MENU.map((m) => (
          <NavLink
            key={m.to}
            to={m.to}
            end={m.to === '/donasi/baru'}
            onClick={onNavigasi}
            className={({ isActive }) =>
              `flex items-center gap-3.5 rounded-xl px-4 py-3 text-[17px] transition ${
                isActive
                  ? 'bg-[#fbf0ec] font-bold text-[#7a1513] shadow-[0_6px_14px_-8px_rgba(0,0,0,0.5)]'
                  : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon name={m.icon} className="size-5" />
            {m.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-5 pt-8">
        <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-5">
          <p className="font-bold text-white">Butuh darah segera?</p>
          <p className="mt-1 max-w-[150px] text-sm leading-snug text-white/70">Catat permintaan darurat dalam satu langkah.</p>
          <Link
            to="/permintaan/baru"
            onClick={onNavigasi}
            className="relative z-10 mt-3 inline-block rounded-xl bg-[#fbf0ec] px-3.5 py-2 text-sm font-bold text-[#7a1513] transition hover:bg-white"
          >
            Permintaan baru
          </Link>
          <svg viewBox="0 0 60 80" className="absolute -right-1 -bottom-3 w-16 opacity-80" aria-hidden="true">
            <path d="M30 2 C30 2 58 38 58 54 A28 28 0 0 1 2 54 C2 38 30 2 30 2Z" fill="#d93a4e" />
            <path d="M16 54 Q16 66 26 71" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>

        <div className="flex items-center gap-3 px-1">
          <span className="grid size-11 place-items-center rounded-full bg-white/15 font-bold text-white">{inisial(petugas?.nama)}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold text-white">{petugas?.nama}</p>
            <p className="text-sm text-white/60">Petugas UDD</p>
          </div>
          <button onClick={logout} className="rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white" title="Keluar" aria-label="Keluar">
            <Icon name="logout" className="size-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

/** Kerangka halaman petugas (tema kaca). Jika belum login, arahkan ke /masuk. */
export default function AdminLayout() {
  const { petugas } = useAuth()
  const lokasi = useLocation()
  const [menuTerbuka, setMenuTerbuka] = useState(false)

  if (!petugas) return <Navigate to="/masuk" replace state={{ dari: lokasi.pathname }} />

  return (
    <>
      {/* "tema-kaca" mengaktifkan gaya kaca di index.css; isolate menjaga latar tetap di belakang */}
      <div className="tema-kaca relative isolate min-h-screen lg:flex">
        <LatarSel />

        <aside className="hidden w-[280px] shrink-0 p-4 lg:block">
          <div className="kaca sticky top-4 h-[calc(100vh-2rem)] overflow-y-auto rounded-[26px]">
            <Sidebar />
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          {/* Navigasi mobile */}
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-white/15 bg-[#5a1210]/80 px-4 py-3 backdrop-blur-lg lg:hidden">
            <Logo to="/dashboard" />
            <button onClick={() => setMenuTerbuka(true)} className="rounded-lg p-2 text-white hover:bg-white/10" aria-label="Buka menu">
              <Icon name="menu" className="size-6" />
            </button>
          </header>
          {menuTerbuka && (
            <div className="fixed inset-0 z-40 lg:hidden">
              <div className="absolute inset-0 bg-[#1a0504]/60 backdrop-blur-[2px]" onClick={() => setMenuTerbuka(false)} />
              <aside className="absolute inset-y-0 left-0 w-[290px] border-r border-white/15 bg-[#4a0f0e]/95 backdrop-blur-xl">
                <Sidebar onNavigasi={() => setMenuTerbuka(false)} />
              </aside>
            </div>
          )}

          <main className="mx-auto max-w-[1320px] px-4 py-6 sm:px-8 lg:py-8">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Di luar .tema-kaca supaya warna bubble-nya tidak ikut berubah */}
      <NotifUrgent />
    </>
  )
}