import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileSpreadsheet,
  FileText,
  MapPin,
  Calendar,
  Scale,
  Coins,
  Wallet,
  CreditCard,
  TrendingUp,
  ChevronRight,
  Check,
} from 'lucide-react';
import { CABANG_LIST, LAPORAN_HARIAN_MOCK, formatRupiah } from '../../mocks/adminPusatMock';

export default function Laporan() {
  const [cabang, setCabang] = useState('Cabang Krajan');
  const [periode, setPeriode] = useState('November 2026 (1 sampai 23 Nov)');
  const [jenisTransaksi, setJenisTransaksi] = useState('Semua');

  const komposisiLaporan = [
    { kategori: 'Kertas', berat: '119,6 kg', persen: 40 },
    { kategori: 'Plastik', berat: '104,6 kg', persen: 35 },
    { kategori: 'Kaca', berat: '41,2 kg', persen: 14 },
    { kategori: 'Logam', berat: '31,4 kg', persen: 11 },
  ];

  const handleDownload = (format) => {
    alert(`Mengunduh laporan ${cabang} — ${periode} dalam format ${format}...`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Laporan</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Rekap kegiatan per cabang. Bisa diunduh untuk rapat dan evaluasi.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => handleDownload('Excel (.xlsx)')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            Unduh Excel
          </button>
          <button
            onClick={() => handleDownload('PDF (.pdf)')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold shadow-xs"
          >
            <FileText className="w-4 h-4" />
            Unduh PDF
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">Cabang</label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={cabang}
              onChange={(e) => setCabang(e.target.value)}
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

        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">Periode laporan</label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
              className="pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700"
            >
              <option>November 2026 (1 sampai 23 Nov)</option>
              <option>Oktober 2026 (1 sampai 31 Okt)</option>
              <option>September 2026 (1 sampai 30 Sep)</option>
            </select>
          </div>
        </div>

        <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200">
          {['Semua', 'Setoran', 'Pencairan'].map((tab) => (
            <button
              key={tab}
              onClick={() => setJenisTransaksi(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                jenisTransaksi === tab
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* 5 Summary KPI Cards */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
        <div className="pt-2 sm:pt-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <Scale className="w-3.5 h-3.5" />
            </span>
            Sampah terkumpul
          </div>
          <div className="text-xl font-extrabold text-slate-900">296,8 kg</div>
          <div className="text-[11px] text-slate-400 mt-0.5">53 setoran</div>
        </div>

        <div className="pt-3 sm:pt-0 sm:pl-5">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Coins className="w-3.5 h-3.5" />
            </span>
            Setoran dan bonus
          </div>
          <div className="text-xl font-extrabold text-slate-900">Rp744.000</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Termasuk bonus voucher Rp31.600</div>
        </div>

        <div className="pt-3 sm:pt-0 sm:pl-5">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Wallet className="w-3.5 h-3.5" />
            </span>
            Tarik tunai
          </div>
          <div className="text-xl font-extrabold text-slate-900">Rp180.000</div>
          <div className="text-[11px] text-slate-400 mt-0.5">3 kali di cabang</div>
        </div>

        <div className="pt-3 sm:pt-0 sm:pl-5">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <CreditCard className="w-3.5 h-3.5" />
            </span>
            Ke rekening dan e-wallet
          </div>
          <div className="text-xl font-extrabold text-slate-900">Rp385.000</div>
          <div className="text-[11px] text-slate-400 mt-0.5">6 pencairan berhasil</div>
        </div>

        <div className="pt-3 sm:pt-0 sm:pl-5">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
            Saldo nasabah bertambah
          </div>
          <div className="text-xl font-extrabold text-emerald-700">+Rp179.000</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Setoran dan bonus dikurangi pencairan</div>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Per hari pengumpulan */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div>
            <h2 className="font-bold text-slate-900">Per hari pengumpulan</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {cabang} buka setiap Senin dan Rabu. Pencairan ke rekening tidak terikat jadwal.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                  <th className="py-3">Hari pengumpulan</th>
                  <th className="py-3 text-right">Setoran</th>
                  <th className="py-3 text-right">Berat</th>
                  <th className="py-3 text-right">Nilai setoran</th>
                  <th className="py-3 text-right">Tarik tunai</th>
                  <th className="py-3 text-right">Nominal tarik tunai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {LAPORAN_HARIAN_MOCK.map((row) => (
                  <tr key={row.hari} className="hover:bg-slate-50/70">
                    <td className="py-3.5 font-semibold text-slate-800">{row.hari}</td>
                    <td className="py-3.5 text-right text-slate-700">{row.setoran}</td>
                    <td className="py-3.5 text-right font-semibold text-slate-800">{row.berat}</td>
                    <td className="py-3.5 text-right font-semibold text-slate-900">
                      {formatRupiah(row.nilaiSetoran)}
                    </td>
                    <td className="py-3.5 text-right text-slate-700">{row.tarikTunai}</td>
                    <td className="py-3.5 text-right text-slate-700">
                      {formatRupiah(row.nominalTarik)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-50/90 font-bold text-xs text-slate-900">
                  <td className="py-3.5 px-2 rounded-l-lg">Total</td>
                  <td className="py-3.5 text-right">53</td>
                  <td className="py-3.5 text-right">296,8 kg</td>
                  <td className="py-3.5 text-right">Rp712.400</td>
                  <td className="py-3.5 text-right">3</td>
                  <td className="py-3.5 px-2 text-right rounded-r-lg">Rp180.000</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Right: Komposisi, Voucher terpakai, Isi file unduhan */}
        <div className="lg:col-span-4 space-y-5">
          {/* Komposisi sampah */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <h2 className="font-bold text-sm text-slate-900">Komposisi sampah</h2>
            <p className="text-xs text-slate-400 mt-0.5 mb-4">Total 296,8 kg</p>

            <div className="space-y-3.5">
              {komposisiLaporan.map((item) => (
                <div key={item.kategori}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">{item.kategori}</span>
                    <div>
                      <span className="font-bold text-slate-900">{item.berat}</span>
                      <span className="text-slate-400 ml-1.5">{item.persen}%</span>
                    </div>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${item.persen * 2}%` }}
                      className="h-full bg-[#267A47] rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Voucher terpakai */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
            <h2 className="font-bold text-sm text-slate-900">Voucher terpakai</h2>
            <p className="text-xs text-slate-400 mt-0.5 mb-3">Semua cabang, November</p>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-700 font-medium">Bonus Plastik 10%</span>
                <span className="font-bold text-slate-900">64 kali, Rp70.400</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-700 font-medium">Bonus Kertas 5%</span>
                <span className="font-bold text-slate-900">51 kali, Rp21.400</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-700 font-medium">Bonus Logam 8%</span>
                <span className="font-bold text-slate-900">12 kali, Rp22.800</span>
              </div>
            </div>

            <Link
              to="/admin-pusat/voucher"
              className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Kelola voucher
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* Isi file unduhan */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2.5">
            <h2 className="font-bold text-sm text-slate-900">Isi file unduhan</h2>
            <ul className="space-y-2 text-xs text-slate-600">
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Ringkasan dan rekap per hari seperti di halaman ini</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Daftar semua transaksi dengan nomor nota</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Rekap voucher terpakai dan pencairan</span>
              </li>
              <li className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <span>Saldo akhir setiap nasabah</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}