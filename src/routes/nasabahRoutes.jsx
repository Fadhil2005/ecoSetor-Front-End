import { Route, Outlet } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { NasabahDataProvider } from '../context/NasabahDataContext';
import NasabahDashboard from '../pages/nasabah/NasabahDashboard';
import Riwayat from '../pages/nasabah/Riwayat';
import DetailTransaksi from '../pages/nasabah/DetailTransaksi';
import JenisSampah from '../pages/nasabah/JenisSampah';
import DetailJenisSampah from '../pages/nasabah/DetailJenisSampah';
import ProfilNasabah from '../pages/nasabah/ProfilNasabah';
import LokasiCabangNasabah from '../pages/nasabah/LokasiCabangNasabah';
import VoucherNasabah from '../pages/nasabah/VoucherNasabah';
import CairkanSaldo from '../pages/nasabah/CairkanSaldo';
import StatusPencairan from '../pages/nasabah/StatusPencairan';

function NasabahScope() {
  return (
    <NasabahDataProvider>
      <Outlet />
    </NasabahDataProvider>
  );
}

export const nasabahRoutes = (
  <Route element={<ProtectedRoute allowedRoles={['nasabah']} />}>
    <Route element={<NasabahScope />}>
      <Route path="/nasabah" element={<NasabahDashboard />} />
      <Route path="/nasabah/riwayat" element={<Riwayat />} />
      <Route path="/nasabah/riwayat/:id" element={<DetailTransaksi />} />
      <Route path="/nasabah/voucher" element={<VoucherNasabah />} />
      <Route path="/nasabah/jenis-sampah" element={<JenisSampah />} />
      <Route path="/nasabah/jenis-sampah/:slug" element={<DetailJenisSampah />} />
      <Route path="/nasabah/lokasi" element={<LokasiCabangNasabah />} />
      <Route path="/nasabah/profil" element={<ProfilNasabah />} />
      <Route path="/nasabah/cairkan-saldo" element={<CairkanSaldo />} />
      <Route path="/nasabah/pencairan/:id" element={<StatusPencairan />} />
    </Route>
  </Route>
);