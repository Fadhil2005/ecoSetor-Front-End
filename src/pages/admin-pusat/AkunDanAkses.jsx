import React, { useState } from 'react';
import {
  UserPlus,
  Store,
  UserCheck,
  UserX,
  MapPin,
  Search,
  Pencil,
  KeyRound,
  CheckCircle2,
  Eye,
  Minus,
  Info,
} from 'lucide-react';
import { AKUN_MOCK, HAK_AKSES_MATRIX, CABANG_LIST } from '../../mocks/adminPusatMock';

export default function AkunDanAkses() {
  const [tabJenis, setTabJenis] = useState('Semua');
  const [cabangFilter, setCabangFilter] = useState('Cabang Krajan');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);

  const filteredAkun = AKUN_MOCK.filter((a) => {
    const matchSearch =
      a.nama.toLowerCase().includes(search.toLowerCase()) ||
      a.username.toLowerCase().includes(search.toLowerCase());
    if (tabJenis === 'Admin cabang') return matchSearch && a.jenis === 'Admin cabang';
    if (tabJenis === 'Pengurus') return matchSearch && a.jenis === 'Pengurus';
    return matchSearch;
  });

  const renderPermissionCell = (val) => {
    const [type, label] = val.split(':');
    if (type === 'ok') {
      return (
        <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          {label}
        </span>
      );
    }
    if (type === 'eye') {
      return (
        <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
          <Eye className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          {label}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-slate-400">
        <Minus className="w-3.5 h-3.5 shrink-0" />
        {label}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Akun dan hak akses</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Admin cabang dan pengurus di 4 cabang. Setiap jenis akun hanya melihat menunya sendiri.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-sm font-semibold transition-colors shadow-xs"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Akun
        </button>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Store className="w-4 h-4" />
            </span>
            Admin cabang
          </div>
          <div className="text-3xl font-bold text-slate-900">4</div>
          <div className="text-xs text-slate-400 mt-1">Satu admin di setiap cabang</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <UserCheck className="w-4 h-4" />
            </span>
            Pengurus aktif
          </div>
          <div className="text-3xl font-bold text-slate-900">5</div>
          <div className="text-xs text-slate-400 mt-1">Mencatat setoran dan tarik tunai</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
              <UserX className="w-4 h-4" />
            </span>
            Pengurus nonaktif
          </div>
          <div className="text-3xl font-bold text-slate-900">1</div>
          <div className="text-xs text-slate-400 mt-1">Tidak bisa masuk, riwayatnya tetap ada</div>
        </div>
      </div>

      {/* Tabel Daftar Akun */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="inline-flex bg-slate-100/80 p-1 rounded-xl self-start">
            {[
              { key: 'Semua', label: 'Semua (10)' },
              { key: 'Admin cabang', label: 'Admin cabang (4)' },
              { key: 'Pengurus', label: 'Pengurus (6)' },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTabJenis(t.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  tabJenis === t.key
                    ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={cabangFilter}
                onChange={(e) => setCabangFilter(e.target.value)}
                className="pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700"
              >
                {CABANG_LIST.map((c) => (
                  <option key={c.id} value={c.nama}>
                    {c.nama}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari nama atau username"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                <th className="py-3">Akun</th>
                <th className="py-3">Jenis akun</th>
                <th className="py-3">Cabang</th>
                <th className="py-3">Status</th>
                <th className="py-3">Terakhir masuk</th>
                <th className="py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredAkun.map((akun) => (
                <tr key={akun.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 pr-3">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full font-bold flex items-center justify-center shrink-0 ${akun.warna}`}
                      >
                        {akun.inisial}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">{akun.nama}</div>
                        <div className="text-[11px] text-slate-400">Username: {akun.username}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5">
                    {akun.jenis === 'Admin cabang' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 font-semibold">
                        <Store className="w-3 h-3" />
                        Admin cabang
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 font-semibold">
                        <UserCheck className="w-3 h-3" />
                        Pengurus
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 text-slate-700 font-medium">{akun.cabang}</td>
                  <td className="py-3.5">
                    {akun.status === 'Aktif' ? (
                      <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                        Aktif
                      </span>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-medium">
                        Nonaktif
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 text-slate-500">{akun.terakhirMasuk}</td>
                  <td className="py-3.5 text-right">
                    <div className="inline-flex items-center gap-3 font-semibold text-emerald-700">
                      <button className="inline-flex items-center gap-1 hover:text-emerald-900">
                        <Pencil className="w-3.5 h-3.5" />
                        Ubah
                      </button>
                      <button className="inline-flex items-center gap-1 hover:text-emerald-900">
                        <KeyRound className="w-3.5 h-3.5" />
                        Reset Password
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Hak akses per jenis akun */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div>
          <h2 className="font-bold text-slate-900">Hak akses per jenis akun</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Dipakai pengembang untuk mengatur menu dan izin setiap akun.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-4 rounded-l-lg">Fitur</th>
                <th className="py-3 px-4">Admin pusat</th>
                <th className="py-3 px-4">Admin cabang</th>
                <th className="py-3 px-4">Pengurus</th>
                <th className="py-3 px-4 rounded-r-lg">Nasabah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {HAK_AKSES_MATRIX.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-medium text-slate-800">{row.fitur}</td>
                  <td className="py-3 px-4">{renderPermissionCell(row.pusat)}</td>
                  <td className="py-3 px-4">{renderPermissionCell(row.cabang)}</td>
                  <td className="py-3 px-4">{renderPermissionCell(row.pengurus)}</td>
                  <td className="py-3 px-4">{renderPermissionCell(row.nasabah)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>
            Keputusan 25 Nov 2026: admin tidak mencatat transaksi (R1). Pengurus boleh mendaftarkan nasabah, admin cabang yang memverifikasi (R2).
          </span>
        </div>
      </div>

      {/* Modal Tambah Akun */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-lg text-slate-900">Tambah Akun Pengelola</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-600 mb-1">Nama Lengkap</label>
                <input type="text" placeholder="Nama lengkap" className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
              <div>
                <label className="block font-medium text-slate-600 mb-1">Username</label>
                <input type="text" placeholder="username_login" className="w-full px-3 py-2 border border-slate-200 rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Jenis Akun</label>
                  <select className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
                    <option>Pengurus</option>
                    <option>Admin cabang</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-600 mb-1">Penempatan Cabang</label>
                  <select className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white">
                    {CABANG_LIST.map((c) => (
                      <option key={c.id}>{c.nama}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold">
                Batal
              </button>
              <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-[#237A46] text-white rounded-xl text-xs font-semibold">
                Simpan Akun
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}