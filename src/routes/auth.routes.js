import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma.js'
import { AppError } from '../lib/errors.js'
import { validate } from '../lib/validate.js'
import { loginSchema } from '../schemas/index.js'
import { buatToken, PERAN, wajibPengguna } from '../middleware/auth.js'
import { ambilProfil } from '../services/klienService.js'

const router = Router()

// POST /api/auth/login
// Satu halaman login untuk petugas DAN klien. Email dicari di tabel Petugas dulu,
// lalu di tabel Klien. "peran" di jawaban dipakai frontend untuk menentukan redirect.
router.post('/login', async (req, res) => {
  const { email, password } = validate(loginSchema, req.body)

  const petugas = await prisma.petugas.findUnique({ where: { email } })
  if (petugas && (await bcrypt.compare(password, petugas.password))) {
    const data = { id: petugas.id, nama: petugas.nama, email: petugas.email }
    return res.json({ token: buatToken(petugas, PERAN.PETUGAS), peran: PERAN.PETUGAS, pengguna: data, petugas: data })
  }

  const klien = await prisma.klien.findUnique({ where: { email } })
  if (klien && (await bcrypt.compare(password, klien.password))) {
    return res.json({ token: buatToken(klien, PERAN.KLIEN), peran: PERAN.KLIEN, pengguna: await ambilProfil(klien.id) })
  }

  throw new AppError(401, 'Email atau password salah')
})

// GET /api/auth/me  (petugas atau klien)
router.get('/me', wajibPengguna, async (req, res) => {
  const { id, peran } = req.pengguna
  if (peran === PERAN.KLIEN) return res.json({ peran, pengguna: await ambilProfil(id) })

  const petugas = await prisma.petugas.findUnique({
    where: { id },
    select: { id: true, nama: true, email: true },
  })
  if (!petugas) throw new AppError(401, 'Sesi tidak valid')
  res.json({ peran, pengguna: petugas })
})

export default router
