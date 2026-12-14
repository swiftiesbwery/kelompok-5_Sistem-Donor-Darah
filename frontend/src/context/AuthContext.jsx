import { createContext, useContext, useEffect, useState } from 'react'
import { api, TOKEN_KEY } from '../lib/api.js'

const AuthContext = createContext(null)
const PENGGUNA_KEY = 'darahkita_pengguna' // { peran: 'PETUGAS' | 'KLIEN', ...data }

/** Halaman tujuan setelah login, dibedakan menurut peran */
// eslint-disable-next-line react-refresh/only-export-components
export const berandaPeran = (peran) => (peran === 'KLIEN' ? '/klien' : '/dashboard')

export function AuthProvider({ children }) {
  const [pengguna, setPengguna] = useState(() => {
    const tersimpan = localStorage.getItem(PENGGUNA_KEY)
    return tersimpan && localStorage.getItem(TOKEN_KEY) ? JSON.parse(tersimpan) : null
  })

  function simpanPengguna(data) {
    localStorage.setItem(PENGGUNA_KEY, JSON.stringify(data))
    setPengguna(data)
  }

  /** Login petugas & klien lewat endpoint yang sama. Mengembalikan peran untuk menentukan redirect. */
  async function login(email, password) {
    const hasil = await api('/auth/login', { method: 'POST', body: { email, password } })
    localStorage.setItem(TOKEN_KEY, hasil.token)
    simpanPengguna({ ...hasil.pengguna, peran: hasil.peran })
    return hasil.peran
  }

  function logout() {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(PENGGUNA_KEY)
    localStorage.removeItem('darahkita_petugas') // kunci versi lama
    setPengguna(null)
  }

  /** Dipakai halaman profil klien setelah data diubah */
  const perbaruiPengguna = (data) => simpanPengguna({ ...pengguna, ...data })

  // api.js mengirim event ini jika server membalas 401 (token kedaluwarsa)
  useEffect(() => {
    window.addEventListener('sesi-berakhir', logout)
    return () => window.removeEventListener('sesi-berakhir', logout)
  }, [])

  const petugas = pengguna?.peran === 'PETUGAS' ? pengguna : null
  const klien = pengguna?.peran === 'KLIEN' ? pengguna : null

  return (
    <AuthContext.Provider value={{ pengguna, petugas, klien, login, logout, perbaruiPengguna }}>{children}</AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
