import { Router } from 'express'
import { parseId } from '../lib/validate.js'
import { wajibLogin } from '../middleware/auth.js'
import { daftarKantong, labelKantong, musnahkanKantong } from '../services/kantongService.js'

const router = Router()
router.use(wajibLogin)

// GET /api/kantong?q=&golonganId=&status=&sort=&page=
router.get('/', async (req, res) => res.json(await daftarKantong(req.query)))

// GET /api/kantong/label?ids=1,2,3  -> data label untuk dicetak (QR dibuat di frontend)
router.get('/label', async (req, res) => res.json(await labelKantong(req.query.ids)))

// POST /api/kantong/:id/musnahkan
router.post('/:id/musnahkan', async (req, res) => {
  await musnahkanKantong(parseId(req.params.id))
  res.json({ message: 'Kantong ditandai dimusnahkan' })
})

export default router
