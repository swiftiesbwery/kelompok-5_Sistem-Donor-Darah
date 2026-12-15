import { Router } from 'express'
import { wajibLogin } from '../middleware/auth.js'
import { csvDonasi, csvPermintaan, csvStok, trenBulanan } from '../services/laporanService.js'

const router = Router()
router.use(wajibLogin)

// GET /api/laporan/tren?jumlah=6  -> donasi & permintaan per bulan (grafik dashboard)
router.get('/tren', async (req, res) => res.json(await trenBulanan(req.query)))

function kirimCsv(res, namaDasar, isi) {
  const tanggal = new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' })
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="${namaDasar}-${tanggal}.csv"`)
  res.send(isi)
}

// GET /api/laporan/stok.csv?status=&golonganId=&q=
router.get('/stok.csv', async (req, res) => kirimCsv(res, 'laporan-stok', await csvStok(req.query)))

// GET /api/laporan/donasi.csv?bulan=2026-12
router.get('/donasi.csv', async (req, res) => kirimCsv(res, 'laporan-donasi', await csvDonasi(req.query)))

// GET /api/laporan/permintaan.csv?bulan=2026-12&status=
router.get('/permintaan.csv', async (req, res) => kirimCsv(res, 'laporan-permintaan', await csvPermintaan(req.query)))

export default router
