import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  Plus,
  Calendar,
  Search,
  Scale,
  Coins,
  FileText,
  ChevronLeft,
  ChevronRight,
  Info,
  X,
  Check,
  Printer,
} from 'lucide-react';
import { TRANSAKSI_CABANG_MOCK, formatRupiah } from '../../mocks/pengurusMock';

export default function RiwayatTransaksi() {
  const [jenisTab, setJenisTab] = useState('Semua');
  const [tanggalFilter, setTanggalFilter] = useState('Hari ini (23 Nov 2026)');
  const [search, setSearch] = useState('');
  const [selectedBukti, setSelectedBukti] = useState(null);

  const filteredData = TRANSAKSI_CABANG_MOCK.filter((trx) => {
    const matchTab = jenisTab === 'Semua' || trx.jenis === jenisTab;
    const matchSearch =
      trx.nasabah.toLowerCase().includes(search.toLowerCase()) ||
      trx.noNasabah.toLowerCase().includes(search.toLowerCase()) ||
      trx.noTransaksi.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Riwayat transaksi</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Setoran dan tarik tunai di Cabang Krajan. Bukti bisa dibuka dan dicetak ulang.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/pengurus/tarik-tunai"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700"
          >
            <Wallet className="w-4 h-4 text-slate-600" />
            Tarik Tunai
          </Link>
          <Link
            to="/pengurus/catat-setoran"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Catat Setoran
          </Link>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200">
          {[
            { key: 'Semua', label: 'Semua (16)' },
            { key: 'Setoran', label: 'Setoran (14)' },
            { key: 'Penarikan', label: 'Penarikan (2)' },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setJenisTab(tab.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                jenisTab === tab.key
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Calendar className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={tanggalFilter}
            onChange={(e) => setTanggalFilter(e.target.value)}
            className="pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700"
          >
            <option>Hari ini (23 Nov 2026)</option>
            <option>Rabu, 18 Nov 2026</option>
            <option>Senin, 16 Nov 2026</option>
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama, nomor nasabah, atau nomor nota"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700"
          />
        </div>
      </div>

      {/* 3 KPI Summary Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs grid grid-cols-1 md:grid-cols-3 gap-5 divide-y md:divide-y-0 md:divide-x divide-slate-100">
        <div className="pt-2 md:pt-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <Scale className="w-4 h-4" />
            </span>
            Setoran
          </div>
          <div className="text-2xl font-extrabold text-slate-900">14 transaksi</div>
          <div className="text-xs text-slate-400 mt-0.5">71,6 kg ditimbang</div>
        </div>

        <div className="pt-3 md:pt-0 md:pl-6">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Coins className="w-4 h-4" />
            </span>
            Nilai setoran
          </div>
          <div className="text-2xl font-extrabold text-slate-900">Rp176.300</div>
          <div className="text-xs text-slate-400 mt-0.5">Sudah masuk ke saldo nasabah</div>
        </div>

        <div className="pt-3 md:pt-0 md:pl-6">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Wallet className="w-4 h-4" />
            </span>
            Penarikan
          </div>
          <div className="text-2xl font-extrabold text-slate-900">2 transaksi</div>
          <div className="text-xs text-slate-400 mt-0.5">Rp130.000 dibayar tunai</div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                <th className="py-3">Waktu</th>
                <th className="py-3">No. transaksi</th>
                <th className="py-3">Nasabah</th>
                <th className="py-3">Jenis</th>
                <th className="py-3">Rincian</th>
                <th className="py-3 text-right">Nominal</th>
                <th className="py-3 pl-4">Dicatat oleh</th>
                <th className="py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredData.map((trx) => {
                const isSetoran = trx.jenis === 'Setoran';
                return (
                  <tr key={trx.noTransaksi} className="hover:bg-slate-50/70">
                    <td className="py-3.5 text-slate-600">{trx.waktu}</td>
                    <td className="py-3.5 font-semibold text-slate-800">{trx.noTransaksi}</td>
                    <td className="py-3.5">
                      <div className="font-semibold text-slate-900">{trx.nasabah}</div>
                      <div className="text-[11px] text-slate-400">{trx.noNasabah}</div>
                    </td>
                    <td className="py-3.5">
                      {isSetoran ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                          Setoran
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 font-medium">
                          Penarikan
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 text-slate-600">{trx.rincian}</td>
                    <td
                      className={`py-3.5 text-right font-bold ${
                        isSetoran ? 'text-emerald-700' : 'text-slate-800'
                      }`}
                    >
                      {isSetoran
                        ? `+${formatRupiah(trx.nominal)}`
                        : `−${formatRupiah(trx.nominal)}`}
                    </td>
                    <td className="py-3.5 pl-4 text-slate-500">{trx.dicatatOleh}</td>
                    <td className="py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedBukti(trx)}
                        className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-900"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Lihat Bukti
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
          <span>Menampilkan 1 sampai {filteredData.length} dari 16 transaksi</span>
          <div className="inline-flex items-center gap-1">
            <button className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:bg-slate-50">
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-500 text-emerald-800 font-bold">
              1
            </button>
            <button className="px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-50">
              2
            </button>
            <button className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50">
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Footer Note */}
      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <Info className="w-3.5 h-3.5 shrink-0" />
        <span>
          Salah catat? Transaksi yang sudah tersimpan tidak bisa diubah dari sini. Laporkan ke admin dengan nomor transaksinya.
        </span>
      </div>

      {/* Modal Lihat Bukti */}
      {selectedBukti && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-slate-400">EcoSetor — Cabang Krajan</div>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {selectedBukti.jenis === 'Setoran' ? 'Nota Setoran' : 'Bukti Penarikan'}
                </h3>
                <div className="text-xs font-semibold text-emerald-700">
                  {selectedBukti.noTransaksi}
                </div>
              </div>
              <button
                onClick={() => setSelectedBukti(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 text-xs border-y border-slate-100">
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Nasabah</span>
                <span className="font-bold text-slate-900">
                  {selectedBukti.nasabah} ({selectedBukti.noNasabah})
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Waktu</span>
                <span className="font-medium text-slate-800">
                  23 Nov 2026, {selectedBukti.waktu}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Rincian</span>
                <span className="font-medium text-slate-800">{selectedBukti.rincian}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Dicatat oleh</span>
                <span className="font-medium text-slate-800">{selectedBukti.dicatatOleh}</span>
              </div>
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-600 font-medium">Nominal</span>
                <span className="text-base font-extrabold text-emerald-700">
                  {selectedBukti.nominal > 0
                    ? `+${formatRupiah(selectedBukti.nominal)}`
                    : `−${formatRupiah(selectedBukti.nominal)}`}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="w-3.5 h-3.5" />
                Cetak Ulang
              </button>
              <button
                onClick={() => setSelectedBukti(null)}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#237A46] text-white rounded-xl text-xs font-semibold"
              >
                <Check className="w-3.5 h-3.5" />
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}