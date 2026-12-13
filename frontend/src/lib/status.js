// Label & warna status (warna mengikuti mockup)
// Label & warna status (warna mengikuti mockup)
export const STATUS_PERMINTAAN = {
  DIAJUKAN: { label: 'Diajukan', badge: 'bg-amber-100 text-amber-800', warna: '#e2ad3b' },
  DIVERIFIKASI: { label: 'Diverifikasi', badge: 'bg-blue-100 text-blue-800', warna: '#4e7dd0' },
  DIPENUHI: { label: 'Dipenuhi', badge: 'bg-green-100 text-green-800', warna: '#2f7d4a' },
  SELESAI: { label: 'Selesai', badge: 'bg-stone-200/70 text-stone-700', warna: '#8e8886' },
  DITOLAK: { label: 'Ditolak', badge: 'bg-darah-100 text-darah-700', warna: '#c42234' },
}

export const STATUS_KANTONG = {
  TERSEDIA: { label: 'Tersedia', badge: 'bg-green-100 text-green-800' },
  KEDALUWARSA: { label: 'Kedaluwarsa', badge: 'bg-orange-100 text-orange-800' },
  DIALOKASIKAN: { label: 'Dialokasikan', badge: 'bg-blue-100 text-blue-800' },
  TERPAKAI: { label: 'Terpakai', badge: 'bg-stone-200/70 text-stone-700' },
  DIMUSNAHKAN: { label: 'Dimusnahkan', badge: 'bg-stone-100 text-stone-500 line-through' },
}

export const STATUS_STOK = {
  AMAN: { label: 'Aman', badge: 'bg-green-100 text-green-800' },
  MENIPIS: { label: 'Menipis', badge: 'bg-darah-100 text-darah-700' },
  KOSONG: { label: 'Kosong', badge: 'bg-darah-600 text-white' },
}

export const URUTAN_STATUS = ['DIAJUKAN', 'DIVERIFIKASI', 'DIPENUHI', 'SELESAI', 'DITOLAK']

// Warna batang status untuk latar gelap (versi lebih terang dari `warna` di atas)
export const WARNA_STATUS_GELAP = {
  DIAJUKAN: '#e0bb55',
  DIVERIFIKASI: '#7d9be6',
  DIPENUHI: '#58b378',
  SELESAI: '#b9b1b0',
  DITOLAK: '#e0584f',
}