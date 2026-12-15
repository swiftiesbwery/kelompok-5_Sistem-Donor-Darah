// Endpoint khusus klien yang sudah login (peran KLIEN di token)
import { Router } from 'express'
import { validate } from '../lib/validate.js'
import { permintaanKlienSchema, profilKlienSchema } from '../schemas/index.js'
import { wajibKlien } from '../middleware/auth.js'
import * as service from '../services/klienService.js'

const router = Router()
router.use(wajibKlien)

// GET /api/klien/profil
router.get('/profil', async (req, res) => {
  res.json(await service.ambilProfil(req.klien.id))
})

// PUT /api/klien/profil
router.put('/profil', async (req, res) => {
  const input = validate(profilKlienSchema, req.body)
  const data = await service.ubahProfil(req.klien.id, input)
  res.json({ message: 'Profil berhasil diperbarui', data })
})

// GET /api/klien/permintaan  -> status permintaan milik klien
router.get('/permintaan', async (req, res) => {
  res.json(await service.daftarPermintaan(req.klien.id))
})

// POST /api/klien/permintaan  { urgent, detail: [{ golonganId, jumlah }] }
router.post('/permintaan', async (req, res) => {
  const input = validate(permintaanKlienSchema, req.body)
  const data = await service.ajukanPermintaan(req.klien.id, input)
  res.status(201).json({ message: `Permintaan ${data.kode} berhasil diajukan`, data })
})

export default router
