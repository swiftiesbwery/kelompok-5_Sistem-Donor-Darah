import { Route, Routes } from 'react-router'
import PublicLayout from './layouts/PublicLayout.jsx'
import AdminLayout from './layouts/AdminLayout.jsx'
import KlienLayout from './layouts/KlienLayout.jsx'
import Beranda from './pages/Beranda.jsx'
import Masuk from './pages/Masuk.jsx'
import AjukanPublik from './pages/AjukanPublik.jsx'
import Dashboard from './pages/Dashboard.jsx'
import PermintaanList from './pages/PermintaanList.jsx'
import PermintaanDetail from './pages/PermintaanDetail.jsx'
import PermintaanFormPage from './pages/PermintaanFormPage.jsx'
import StokKantong from './pages/StokKantong.jsx'
import LabelKantong from './pages/LabelKantong.jsx'
import PendonorList from './pages/PendonorList.jsx'
import PendonorFormPage from './pages/PendonorFormPage.jsx'
import CatatDonasi from './pages/CatatDonasi.jsx'
import SyaratDonor from './pages/SyaratDonor.jsx'
import NotFound from './pages/NotFound.jsx'
import KlienProfil from './pages/KlienProfil.jsx'
import KlienAjukan from './pages/KlienAjukan.jsx'
import KlienStatus from './pages/KlienStatus.jsx'

export default function App() {
  return (
    <Routes>
      {/* Halaman publik */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<Beranda />} />
        {/* /ajukan sekarang wajib login: diarahkan ke formulir klien atau halaman Masuk */}
        <Route path="/ajukan" element={<AjukanPublik />} />
      </Route>
      <Route path="/syarat-donor" element={<SyaratDonor />} />
      {/* Satu halaman login untuk petugas & klien; redirect setelah login dibedakan menurut peran */}
      <Route path="/masuk" element={<Masuk />} />

      {/* Halaman petugas (wajib login) */}
      <Route element={<AdminLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/permintaan" element={<PermintaanList />} />
        <Route path="/permintaan/baru" element={<PermintaanFormPage />} />
        <Route path="/permintaan/:id" element={<PermintaanDetail />} />
        <Route path="/permintaan/:id/ubah" element={<PermintaanFormPage />} />
        <Route path="/stok" element={<StokKantong />} />
        <Route path="/stok/label" element={<LabelKantong />} />
        <Route path="/pendonor" element={<PendonorList />} />
        <Route path="/pendonor/baru" element={<PendonorFormPage />} />
        <Route path="/pendonor/:id" element={<PendonorFormPage />} />
        <Route path="/donasi/baru" element={<CatatDonasi />} />
      </Route>

      {/* Halaman klien (wajib login sebagai klien) */}
      <Route element={<KlienLayout />}>
        <Route path="/klien" element={<KlienProfil />} />
        <Route path="/klien/ajukan" element={<KlienAjukan />} />
        <Route path="/klien/status" element={<KlienStatus />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
