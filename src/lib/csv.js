// Pembuat file CSV sederhana untuk laporan.
// Pemisah kolom: titik koma (;) karena Excel berbahasa Indonesia memakai ; sebagai pemisah daftar.
// Google Sheets dan LibreOffice mendeteksinya otomatis. Ubah PEMISAH di bawah bila perlu koma.
const PEMISAH = ';'

function sel(nilai) {
  if (nilai === null || nilai === undefined) return ''
  let teks = String(nilai)
  // Cegah "CSV injection": sel yang diawali = + - @ bisa dibaca Excel sebagai rumus
  if (/^[=+\-@\t\r]/.test(teks) && Number.isNaN(Number(teks))) teks = `'${teks}`
  return /[";\r\n]/.test(teks) ? `"${teks.replaceAll('"', '""')}"` : teks
}

/** header: ['Kolom A', ...]; baris: [[a, b, ...], ...]. BOM di depan agar Excel membaca UTF-8. */
export function buatCsv(header, baris) {
  return '﻿' + [header, ...baris].map((r) => r.map(sel).join(PEMISAH)).join('\r\n') + '\r\n'
}

const ZONA = 'Asia/Jakarta'
export const csvTanggal = (d) => (d ? new Date(d).toLocaleDateString('sv-SE', { timeZone: ZONA }) : '')
export const csvTanggalJam = (d) => (d ? new Date(d).toLocaleString('sv-SE', { timeZone: ZONA }).slice(0, 16) : '')
/** Kolom bertipe @db.Date (disimpan tengah malam UTC) */
export const csvTanggalSaja = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '')
