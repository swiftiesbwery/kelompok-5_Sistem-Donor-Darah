// Pembungkus Fetch API: menambah token login, mengubah query object menjadi URL,
// dan melempar ApiError berisi pesan + error per field dari backend.
export const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
export const TOKEN_KEY = 'darahkita_token'

export class ApiError extends Error {
  constructor(status, data = {}) {
    super(data.message || 'Terjadi kesalahan')
    this.status = status
    this.errors = data.errors || {} // { namaField: 'pesan' }
    this.data = data
  }
}

export async function api(path, { method = 'GET', body, params } = {}) {
  let url = BASE_URL + path
  if (params) {
    const qs = new URLSearchParams()
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v)
    })
    if (qs.toString()) url += `?${qs}`
  }

  const token = localStorage.getItem(TOKEN_KEY)
  let res
  try {
    res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, { message: 'Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.' })
  }

  const data = await res.json().catch(() => ({}))

  if (res.status === 401 && token) {
    // token kedaluwarsa -> keluarkan pengguna
    window.dispatchEvent(new Event('sesi-berakhir'))
  }
  if (!res.ok) throw new ApiError(res.status, data)
  return data
}

/**
 * Unduh file CSV dari backend. Endpoint laporan butuh token login, jadi tidak bisa
 * dibuka lewat link biasa: file diambil dengan fetch lalu disimpan lewat link sementara.
 */
export async function unduhCsv(path, params) {
  const qs = new URLSearchParams()
  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, v)
  })
  const token = localStorage.getItem(TOKEN_KEY)
  let res
  try {
    res = await fetch(`${BASE_URL}${path}${qs.toString() ? `?${qs}` : ''}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
  } catch {
    throw new ApiError(0, { message: 'Tidak dapat terhubung ke server. Pastikan backend sudah berjalan.' })
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    if (res.status === 401 && token) window.dispatchEvent(new Event('sesi-berakhir'))
    throw new ApiError(res.status, data)
  }
  const nama = /filename="([^"]+)"/.exec(res.headers.get('Content-Disposition') ?? '')?.[1] ?? 'laporan.csv'
  const url = URL.createObjectURL(await res.blob())
  const a = document.createElement('a')
  a.href = url
  a.download = nama
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return nama
}
