import React from 'react';
import { Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { PengurusDataProvider } from '../context/PengurusDataContext';
import PengurusLayout from '../layouts/PengurusLayout';
import BerandaPengurus from '../pages/pengurus/BerandaPengurus';
import CatatSetoran from '../pages/pengurus/CatatSetoran';
import TarikTunai from '../pages/pengurus/TarikTunai';
import RegisterNasabah from '../pages/pengurus/RegisterNasabah';
import RiwayatTransaksi from '../pages/pengurus/RiwayatTransaksi';
import VerifikasiRekening from '../pages/pengurus/VerifikasiRekening';
import CekPencairan from '../pages/pengurus/CekPencairan';

export const pengurusRoutes = (
  <Route element={<ProtectedRoute allowedRoles={['pengurus']} />}>
    <Route
      path="/pengurus"
      element={
        <PengurusDataProvider>
          <PengurusLayout />
        </PengurusDataProvider>
      }
    >
      <Route index element={<BerandaPengurus />} />
      <Route path="catat-setoran" element={<CatatSetoran />} />
      <Route path="tarik-tunai" element={<TarikTunai />} />
      <Route path="register-nasabah" element={<RegisterNasabah />} />
      <Route path="riwayat" element={<RiwayatTransaksi />} />
      <Route path="verifikasi-rekening" element={<VerifikasiRekening />} />
      <Route path="pencairan" element={<CekPencairan />} />
    </Route>
  </Route>
);