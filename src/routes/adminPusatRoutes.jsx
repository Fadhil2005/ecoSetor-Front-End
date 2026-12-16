import React from 'react';
import { Route } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AdminPusatLayout from '../layouts/AdminPusatLayout';
import Ringkasan from '../pages/admin-pusat/Ringkasan';
import DataNasabah from '../pages/admin-pusat/DataNasabah';
import AkunDanAkses from '../pages/admin-pusat/AkunDanAkses';
import HargaDanKlasifikasi from '../pages/admin-pusat/HargaDanKlasifikasi';
import Voucher from '../pages/admin-pusat/Voucher';
import BuatVoucher from '../pages/admin-pusat/BuatVoucher';
import Pencairan from '../pages/admin-pusat/Pencairan';
import Cabang from '../pages/admin-pusat/Cabang';
import Laporan from '../pages/admin-pusat/Laporan';

export const adminPusatRoutes = (
  <Route element={<ProtectedRoute allowedRoles={['admin_pusat']} />}>
    <Route
      path="/admin-pusat"
      element={
          <AdminPusatLayout />
      }
    >
      <Route index element={<Ringkasan />} />
      <Route path="nasabah" element={<DataNasabah />} />
      <Route path="akun" element={<AkunDanAkses />} />
      <Route path="harga" element={<HargaDanKlasifikasi />} />
      <Route path="voucher" element={<Voucher />} />
      <Route path="voucher/buat" element={<BuatVoucher />} />
      <Route path="pencairan" element={<Pencairan />} />
      <Route path="cabang" element={<Cabang />} />
      <Route path="laporan" element={<Laporan />} />
    </Route>
  </Route>
);