import jwt from 'jsonwebtoken'
import { AppError } from '../lib/errors.js'

const SECRET = () => process.env.JWT_SECRET || 'rahasia-dev'

/** Dua jenis pengguna memakai halaman login yang sama, dibedakan lewat "peran" di token */
export const PERAN = { PETUGAS: 'PETUGAS', KLIEN: 'KLIEN' }

export function buatToken(pengguna, peran = PERAN.PETUGAS) {
  return jwt.sign({ id: pengguna.id, nama: pengguna.nama, peran }, SECRET(), { expiresIn: '8h' })
}

function bacaToken(req) {
  const header = req.headers.authorization || ''
  const [jenis, token] = header.split(' ')
  if (jenis !== 'Bearer' || !token) return null
  try {
    const isi = jwt.verify(token, SECRET())
    return { ...isi, peran: isi.peran ?? PERAN.PETUGAS } // token lama (tanpa peran) = petugas
  } catch {
    return null
  }
}

/** Wajib login (petugas UDD) */
export function wajibLogin(req, res, next) {
  const pengguna = bacaToken(req)
  if (!pengguna) throw new AppError(401, 'Silakan masuk sebagai petugas terlebih dahulu')
  // 403 (bukan 401) supaya klien yang salah alamat tidak ikut dikeluarkan dari sesinya
  if (pengguna.peran !== PERAN.PETUGAS) throw new AppError(403, 'Halaman ini khusus petugas UDD')
  req.petugas = pengguna
  next()
}

/** Wajib login sebagai klien (rumah sakit / keluarga pasien) */
export function wajibKlien(req, res, next) {
  const pengguna = bacaToken(req)
  if (!pengguna) throw new AppError(401, 'Anda perlu login/masuk terlebih dahulu')
  if (pengguna.peran !== PERAN.KLIEN) throw new AppError(403, 'Halaman ini khusus akun klien')
  req.klien = pengguna
  next()
}

/** Wajib login, petugas maupun klien (misal: GET /api/auth/me) */
export function wajibPengguna(req, res, next) {
  const pengguna = bacaToken(req)
  if (!pengguna) throw new AppError(401, 'Sesi tidak valid')
  req.pengguna = pengguna
  next()
}
