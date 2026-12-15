// Layanan untuk klien (rumah sakit / keluarga pasien) yang login:
// profil, pengajuan permintaan dengan data terisi otomatis, dan status permintaan miliknya.
import { prisma } from '../lib/prisma.js'
import { AppError } from '../lib/errors.js'
import { tambahHari } from '../lib/tanggal.js'
import { LABEL_STATUS } from '../rules/statusPermintaan.js'
import { bentukRingkas, buatPermintaan, includeRingkas } from './permintaanService.js'

// Permintaan klien tidak memilih tanggal: urgent = dibutuhkan besok (H-1), biasa = 7 hari lagi
const HARI_DIBUTUHKAN = { urgent: 1, biasa: 7 }

const pilihProfil = {
  id: true,
  nama: true,
  email: true,
  telepon: true,
  rumahSakit: { select: { id: true, nama: true, alamat: true, telepon: true } },
}

export async function ambilProfil(klienId) {
  const klien = await prisma.klien.findUnique({ where: { id: klienId }, select: pilihProfil })
  if (!klien) throw new AppError(401, 'Sesi tidak valid. Silakan masuk kembali.')
  return klien
}

export async function ubahProfil(klienId, input) {
  const rs = await prisma.rumahSakit.findUnique({ where: { id: input.rumahSakitId } })
  if (!rs) throw new AppError(400, 'Data tidak valid', { errors: { rumahSakitId: 'Rumah sakit tidak ditemukan' } })
  await prisma.klien.update({ where: { id: klienId }, data: input })
  return ambilProfil(klienId)
}

/** Tanggal (tanpa jam) n hari dari sekarang, disimpan tengah malam UTC seperti kolom DATE lainnya */
function tanggalDariSekarang(hari) {
  const d = tambahHari(new Date(), hari)
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
}

/** input = { urgent, detail } — nama, kontak, dan rumah sakit diisi dari profil */
export async function ajukanPermintaan(klienId, input) {
  const profil = await ambilProfil(klienId)
  return buatPermintaan(
    {
      namaPemohon: profil.nama,
      kontak: profil.telepon,
      rumahSakitId: profil.rumahSakit.id,
      dibutuhkanSebelum: tanggalDariSekarang(input.urgent ? HARI_DIBUTUHKAN.urgent : HARI_DIBUTUHKAN.biasa),
      catatan: null,
      urgent: input.urgent,
      detail: input.detail,
    },
    null,
    klienId,
  )
}

/** Semua permintaan milik klien, terbaru dulu, lengkap dengan info untuk langkah status */
export async function daftarPermintaan(klienId) {
  const rows = await prisma.permintaan.findMany({
    where: { klienId },
    include: { ...includeRingkas, log: { orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] } },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  })
  return rows.map((p) => {
    const logTolak = p.log.findLast((l) => l.keStatus === 'DITOLAK')
    return {
      ...bentukRingkas(p),
      alasanTolak: p.alasanTolak,
      ditolakDari: logTolak?.dariStatus ?? null,
      updatedAt: p.updatedAt,
      riwayat: p.log.map((l) => ({
        keStatus: l.keStatus,
        keStatusLabel: LABEL_STATUS[l.keStatus],
        keterangan: l.keterangan,
        createdAt: l.createdAt,
      })),
    }
  })
}
