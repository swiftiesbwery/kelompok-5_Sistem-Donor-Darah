import { z } from 'zod'
import { prisma } from '../lib/prisma.js'
import { validate } from '../lib/validate.js'
import { buatKode, PREFIX } from '../lib/kode.js'
import { selisihHari, rentangBulan } from '../lib/tanggal.js'
import { buatCsv, csvTanggal, csvTanggalJam, csvTanggalSaja } from '../lib/csv.js'
import { SEMUA_STATUS, LABEL_STATUS } from '../rules/statusPermintaan.js'
import { buatFilterPermintaan } from './permintaanService.js'
import { buatWhereKantong, querySchema as kantongQuery, statusTampil } from './kantongService.js'

const kunciBulan = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

// ---------------------------------------------------------------------
// TREN: donasi & permintaan per bulan (untuk grafik dashboard)
// ---------------------------------------------------------------------

const trenSchema = z.object({ jumlah: z.coerce.number().int().min(3).max(12).default(6) })

export async function trenBulanan(queryMentah) {
  const { jumlah } = validate(trenSchema, queryMentah)
  const sekarang = new Date()
  const awal = new Date(sekarang.getFullYear(), sekarang.getMonth() - (jumlah - 1), 1)

  const [donasi, permintaan] = await Promise.all([
    prisma.donasi.findMany({ where: { tanggal: { gte: awal } }, select: { tanggal: true } }),
    prisma.permintaan.findMany({ where: { createdAt: { gte: awal } }, select: { createdAt: true } }),
  ])

  // siapkan semua bulan (juga yang kosong) supaya grafik tidak bolong
  const peta = new Map()
  for (let i = 0; i < jumlah; i++) {
    const kunci = kunciBulan(new Date(awal.getFullYear(), awal.getMonth() + i, 1))
    peta.set(kunci, { bulan: kunci, donasi: 0, permintaan: 0 })
  }
  for (const d of donasi) {
    const b = peta.get(kunciBulan(d.tanggal))
    if (b) b.donasi++
  }
  for (const p of permintaan) {
    const b = peta.get(kunciBulan(p.createdAt))
    if (b) b.permintaan++
  }

  const data = [...peta.values()]
  return {
    data,
    total: {
      donasi: data.reduce((t, b) => t + b.donasi, 0),
      permintaan: data.reduce((t, b) => t + b.permintaan, 0),
    },
  }
}

// ---------------------------------------------------------------------
// EKSPOR CSV
// ---------------------------------------------------------------------

const bulanSchema = z.object({
  bulan: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Format bulan: YYYY-MM').optional(),
})

export async function csvStok(queryMentah) {
  const query = validate(kantongQuery.partial({ sort: true, page: true, limit: true }), queryMentah)
  const sekarang = new Date()
  const rows = await prisma.kantong.findMany({
    where: buatWhereKantong(query, sekarang),
    orderBy: [{ tanggalKedaluwarsa: 'asc' }, { id: 'asc' }],
    include: {
      golongan: { select: { kode: true } },
      donasi: { select: { pendonor: { select: { nama: true } } } },
    },
  })
  return buatCsv(
    ['Kode Kantong', 'Golongan', 'Volume (ml)', 'Pendonor', 'Tanggal Ambil', 'Tanggal Kedaluwarsa', 'Sisa Hari', 'Status'],
    rows.map((k) => [
      buatKode(PREFIX.kantong, k.id),
      k.golongan.kode,
      k.volumeMl,
      k.donasi.pendonor.nama,
      csvTanggal(k.tanggalAmbil),
      csvTanggal(k.tanggalKedaluwarsa),
      selisihHari(sekarang, k.tanggalKedaluwarsa),
      statusTampil(k, sekarang),
    ]),
  )
}

export async function csvDonasi(queryMentah) {
  const { bulan } = validate(bulanSchema, queryMentah)
  const rows = await prisma.donasi.findMany({
    where: bulan ? { tanggal: rentangBulan(bulan) } : {},
    orderBy: [{ tanggal: 'asc' }, { id: 'asc' }],
    include: {
      pendonor: { include: { golongan: { select: { kode: true } } } },
      petugas: { select: { nama: true } },
      kantong: { select: { id: true, volumeMl: true } },
    },
  })
  return buatCsv(
    ['Kode Donasi', 'Tanggal', 'Pendonor', 'Golongan', 'Berat Badan (kg)', 'Hemoglobin (g/dL)', 'Tekanan Darah', 'Petugas', 'Kode Kantong', 'Volume (ml)', 'Catatan'],
    rows.map((d) => [
      buatKode(PREFIX.donasi, d.id),
      csvTanggalJam(d.tanggal),
      d.pendonor.nama,
      d.pendonor.golongan.kode,
      d.beratBadan,
      d.hemoglobin,
      d.tekananDarah,
      d.petugas?.nama,
      d.kantong ? buatKode(PREFIX.kantong, d.kantong.id) : '',
      d.kantong?.volumeMl,
      d.catatan,
    ]),
  )
}

export async function csvPermintaan(queryMentah) {
  const { bulan, status } = validate(bulanSchema.extend({ status: z.enum(SEMUA_STATUS).optional() }), queryMentah)
  const where = buatFilterPermintaan({ bulan })
  if (status) where.status = status
  const rows = await prisma.permintaan.findMany({
    where,
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    include: {
      rumahSakit: { select: { nama: true } },
      detail: { include: { golongan: { select: { kode: true } } }, orderBy: { golonganId: 'asc' } },
    },
  })
  return buatCsv(
    ['Kode Permintaan', 'Tanggal Diajukan', 'Pemohon', 'Kontak', 'Rumah Sakit', 'Dibutuhkan Sebelum', 'Urgent', 'Status', 'Kebutuhan', 'Total Kantong', 'Alasan Ditolak', 'Catatan'],
    rows.map((p) => [
      buatKode(PREFIX.permintaan, p.id),
      csvTanggalJam(p.createdAt),
      p.namaPemohon,
      p.kontak,
      p.rumahSakit.nama,
      csvTanggalSaja(p.dibutuhkanSebelum),
      p.urgent ? 'Ya' : 'Tidak',
      LABEL_STATUS[p.status],
      p.detail.map((d) => `${d.golongan.kode} x${d.jumlah}`).join(', '),
      p.detail.reduce((t, d) => t + d.jumlah, 0),
      p.alasanTolak,
      p.catatan,
    ]),
  )
}
