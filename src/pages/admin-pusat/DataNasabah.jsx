import React, { useState } from 'react';
import {
  UserPlus,
  Users,
  UserCheck,
  Wallet,
  Search,
  MapPin,
  Pencil,
  KeyRound,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import { NASABAH_MOCK, CABANG_LIST, formatRupiah } from '../../mocks/adminPusatMock';

export default function DataNasabah() {
  const [search, setSearch] = useState('');
  const [tabFilter, setTabFilter] = useState('Semua');
  const [cabangFilter, setCabangFilter] = useState('Cabang Krajan');
  const [showModal, setShowModal] = useState(false);

  const filteredData = NASABAH_MOCK.filter((n) => {
    const matchSearch =
      n.nama.toLowerCase().includes(search.toLowerCase()) ||
      n.id.toLowerCase().includes(search.toLowerCase());
    if (tabFilter === 'Menunggu verifikasi') {
      return matchSearch && n.verifikasi === 'Menunggu verifikasi';
    }
    if (tabFilter === 'Nonaktif') {
      return matchSearch && n.status === 'Nonaktif';
    }
    return matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Data nasabah</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            134 nasabah di {cabangFilter}. Pengurus mendaftarkan, admin cabang memverifikasi.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-sm font-semibold transition-colors shadow-xs"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Nasabah
        </button>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <Users className="w-4 h-4" />
            </span>
            Nasabah aktif
          </div>
          <div className="text-3xl font-bold text-slate-900">128</div>
          <div className="text-xs text-slate-400 mt-1">Bisa masuk, setor, dan menabung</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <UserCheck className="w-4 h-4" />
            </span>
            Menunggu verifikasi
          </div>
          <div className="text-3xl font-bold text-slate-900">3</div>
          <div className="text-xs text-slate-400 mt-1">Diverifikasi admin cabang</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Wallet className="w-4 h-4" />
            </span>
            Total saldo nasabah
          </div>
          <div className="text-3xl font-bold text-slate-900">Rp18.640.500</div>
          <div className="text-xs text-slate-400 mt-1">Saldo yang bisa dicairkan</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama atau nomor nasabah"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200">
            {[
              { key: 'Semua', label: 'Semua (134)' },
              { key: 'Menunggu verifikasi', label: 'Menunggu verifikasi (3)' },
              { key: 'Nonaktif', label: 'Nonaktif (6)' },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setTabFilter(t.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  tabFilter === t.key
                    ? 'bg-emerald-50 text-emerald-800'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative self-start lg:self-auto">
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
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                <th className="py-3.5 px-5">Nasabah</th>
                <th className="py-3.5 px-4">Alamat</th>
                <th className="py-3.5 px-4">No. HP</th>
                <th className="py-3.5 px-4 text-right">Saldo</th>
                <th className="py-3.5 px-4">Verifikasi</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredData.map((row) => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full font-bold flex items-center justify-center shrink-0 ${row.warna}`}
                      >
                        {row.inisial}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">{row.nama}</div>
                        <div className="text-[11px] text-slate-400">{row.id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{row.alamat}</td>
                  <td className="py-3.5 px-4 text-slate-600 font-mono">{row.hp}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                    {formatRupiah(row.saldo)}
                  </td>
                  <td className="py-3.5 px-4">
                    {row.verifikasi === 'Menunggu verifikasi' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-medium">
                        <Clock className="w-3 h-3" />
                        Menunggu verifikasi
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                        <CheckCircle2 className="w-3 h-3" />
                        Terverifikasi
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                      {row.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button className="px-2.5 py-1.5 font-semibold text-emerald-700 hover:bg-emerald-50 rounded-lg">
                        Detail
                      </button>
                      <button
                        title="Ubah data"
                        className="p-1.5 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        title="Reset password"
                        className="p-1.5 border border-slate-200 rounded-lg text-slate-500 hover:bg-slate-50"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>Menampilkan 1 sampai 10 dari 134 nasabah, terbaru di atas</div>
          <div className="inline-flex items-center gap-1">
            <button className="p-1.5 rounded-lg border border-slate-200 text-slate-400">
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-800 font-bold">1</button>
            <button className="w-7 h-7 rounded-lg hover:bg-slate-100">2</button>
            <button className="w-7 h-7 rounded-lg hover:bg-slate-100">3</button>
            <span className="px-1">...</span>
            <button className="w-7 h-7 rounded-lg hover:bg-slate-100">14</button>
            <button className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal Tambah Nasabah */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-lg text-slate-900">Tambah Nasabah Baru</h3>
            <div className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  placeholder="Contoh: Bu Siti Aminah"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Nomor WhatsApp</label>
                <input
                  type="text"
                  placeholder="0812-xxxx-xxxx"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Alamat Dusun / RT</label>
                <input
                  type="text"
                  placeholder="Dusun Krajan RT 03"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600"
              >
                Batal
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-[#237A46] text-white rounded-xl text-xs font-semibold"
              >
                Simpan Nasabah
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}