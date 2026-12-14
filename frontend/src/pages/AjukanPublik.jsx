import { Navigate } from 'react-router'
import { useAuth } from '../context/AuthContext.jsx'
import { PESAN_PERLU_LOGIN } from '../components/TombolAjukan.jsx'

/**
 * /ajukan (alamat lama formulir publik). Permintaan sekarang wajib login:
 * klien diarahkan ke formulirnya, petugas ke formulir petugas,
 * dan yang belum login ke halaman Masuk dengan pesan "Anda perlu login/masuk terlebih dahulu".
 */
export default function AjukanPublik() {
  const { klien, petugas } = useAuth()
  if (klien) return <Navigate to="/klien/ajukan" replace />
  if (petugas) return <Navigate to="/permintaan/baru" replace />
  return <Navigate to="/masuk" replace state={{ dari: '/klien/ajukan', pesan: PESAN_PERLU_LOGIN }} />
}
