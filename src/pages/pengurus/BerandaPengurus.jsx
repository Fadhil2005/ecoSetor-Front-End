import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Scale,
  Wallet,
  UserPlus,
  ChevronRight,
  Clock,
  Info,
  Package,
} from 'lucide-react';
import { usePengurusData } from '../../context/PengurusDataContext';
import { formatRupiah } from '../../utils/formatters';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat pagi';
  if (hour < 15) return 'Selamat siang';
  if (hour < 18) return 'Selamat sore';
  return 'Selamat malam';
}

function getTodayLabel() {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

export default function BerandaPengurus() {
  const navigate = useNavigate();
  const { data, loading, error, refreshData } = usePengurusData();
  const [cariNasabah, setCariNasabah] = useState('');

  const handleMulaiSetoran = (e) => {
    e.preventDefault();
    navigate('/pengurus/catat-setoran', { state: { query: cariNasabah } });
  };

  if (loading && !data) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat data operasional cabang...
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-6 text-center space-y-3">
        <p className="text-sm text-red-600 font-medium">{error}</p>
        <button
          type="button"
          onClick={() => refreshData()}
          className="px-4 py-2 rounded-xl bg-[#1B4B2D] text-white text-xs font-semibold"
        >
          Muat ulang
        </button>
      </div>
    );
  }

  const officer = data?.officer || { nama: 'Pengurus' };
  const branch = data?.branch || { nama: 'Cabang EcoSetor', statusAktif: true };
  const transactions = data?.transactions || [];
  const wastePrices = data?.wastePrices || [];
  const latestPriceDate = data?.latestPriceDate || '-';
  const todaySummary = data?.todaySummary || {
    setoranCount: 0,
    totalBeratKg: 0,
    totalNilaiSetoran: 0,
    totalPenarikanTunai: 0,
    pendingTarikTunaiCount: 0,
  };

  return (
    <div className="space-y-6">
      {/* Greeting Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {getGreeting()}, {officer.nama}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {getTodayLabel()}. {branch.nama}{' '}
          {branch.statusAktif ? 'aktif melayani transaksi.' : 'sedang nonaktif.'}
        </p>
      </div>

      {/* Top 2 Action Hero Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Card Hijau Tua: Catat Setoran Baru */}
        <form
          onSubmit={handleMulaiSetoran}
          className="lg:col-span-7 bg-[#1B4B2D] text-white rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xs"
        >
          <div className="space-y-3 flex-1 w-full">
            <div>
              <h2 className="text-lg font-bold">Catat setoran baru</h2>
              <p className="text-xs text-emerald-100/80 mt-1 leading-relaxed">
                Cari nasabah, timbang setiap jenis sampah, lalu simpan. Nota langsung masuk ke akun nasabah.
              </p>
            </div>

            <div className="space-y-1.5 pt-1">
              <label className="block text-[11px] font-medium text-emerald-200/80">
                Nasabah
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Ketik nama atau nomor nasabah"
                  value={cariNasabah}
                  onChange={(e) => setCariNasabah(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white text-slate-800 rounded-xl text-xs placeholder:text-slate-400 focus:outline-hidden"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#2A7C49] hover:bg-[#318F55] text-white rounded-xl text-xs font-semibold transition-colors"
            >
              <Scale className="w-4 h-4" />
              Mulai Catat Setoran
            </button>
          </div>

          {/* Ilustrasi Timbangan Sederhana */}
          <div className="hidden sm:flex flex-col items-center justify-center w-32 h-32 rounded-full bg-emerald-800/40 shrink-0 p-3">
            <div className="w-16 h-10 bg-amber-300 rounded-t-xl border-b-4 border-amber-500 flex items-center justify-center">
              <span className="w-8 h-1.5 bg-amber-600/40 rounded-full" />
            </div>
            <div className="w-20 h-9 bg-emerald-500 rounded-lg mt-1 flex items-center justify-center">
              <span className="px-2 py-0.5 bg-[#12331E] text-emerald-200 text-[10px] font-mono font-bold rounded-xs">
                2,5 kg
              </span>
            </div>
          </div>
        </form>

        {/* Card Krem: Tarik Tunai */}
        <div className="lg:col-span-5 bg-[#FAF4DE] border border-amber-200/60 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-slate-900">Tarik tunai</h2>
                {todaySummary.pendingTarikTunaiCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-200 text-amber-900 text-[11px] font-bold">
                    {todaySummary.pendingTarikTunaiCount} menunggu
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Konfirmasi pengajuan tarik tunai nasabah di cabang. Bukti penarikan langsung masuk ke akun nasabah.
              </p>
            </div>
            <div className="w-16 h-16 rounded-full bg-amber-200/60 flex items-center justify-center text-emerald-700 shrink-0">
              <Wallet className="w-7 h-7" />
            </div>
          </div>

          <div className="pt-5">
            <Link
              to="/pengurus/tarik-tunai"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold transition-colors"
            >
              <Wallet className="w-4 h-4" />
              Proses Tarik Tunai
            </Link>
          </div>
        </div>
      </div>

      {/* Main Split Content: Left Table + Right 3 Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Transaksi terbaru */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-slate-900">Transaksi terbaru</h2>
              <p className="text-xs text-slate-400">Terbaru di atas ({branch.nama})</p>
            </div>
            <Link
              to="/pengurus/riwayat"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Lihat semua
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {transactions.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
              Belum ada transaksi tercatat di {branch.nama}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                    <th className="py-2.5">Waktu</th>
                    <th className="py-2.5">No. transaksi</th>
                    <th className="py-2.5">Nasabah</th>
                    <th className="py-2.5">Jenis</th>
                    <th className="py-2.5 text-right">Nominal</th>
                    <th className="py-2.5 pl-4">Dicatat oleh</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {transactions.slice(0, 8).map((trx) => {
                    const isSetoran = trx.jenis === 'Setoran';
                    const isCanceled = trx.status === 'ditolak';
                    return (
                      <tr key={trx.id} className="hover:bg-slate-50/70">
                        <td className="py-3 text-slate-600">
                          <div>{trx.waktu}</div>
                          <div className="text-[10px] text-slate-400">{trx.tanggal}</div>
                        </td>
                        <td className="py-3 font-semibold text-slate-800">
                          {trx.noTransaksi}
                        </td>
                        <td className="py-3">
                          <div className="font-semibold text-slate-900">{trx.nasabah}</div>
                          <div className="text-[11px] text-slate-400">{trx.noNasabah}</div>
                        </td>
                        <td className="py-3">
                          {isCanceled ? (
                            <span className="px-2.5 py-1 rounded-full bg-red-50 text-red-700 font-medium">
                              Dibatalkan
                            </span>
                          ) : isSetoran ? (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                              Setoran
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 font-medium">
                              Penarikan
                            </span>
                          )}
                        </td>
                        <td
                          className={`py-3 text-right font-bold ${
                            isCanceled
                              ? 'text-slate-400 line-through'
                              : isSetoran
                                ? 'text-emerald-700'
                                : 'text-slate-800'
                          }`}
                        >
                          {isSetoran
                            ? `+${formatRupiah(Math.abs(trx.nominal))}`
                            : `−${formatRupiah(Math.abs(trx.nominal))}`}
                        </td>
                        <td className="py-3 pl-4 text-slate-500">{trx.dicatatOleh}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="lg:col-span-4 space-y-5">
          {/* Nasabah baru? */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="flex items-start gap-3">
              <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Nasabah baru?</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Daftarkan dulu untuk membuat nomor nasabah dan token aktivasi, lalu catat setoran pertamanya.
                </p>
              </div>
            </div>

            <Link
              to="/pengurus/register-nasabah"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-800 transition-colors"
            >
              <UserPlus className="w-4 h-4 text-slate-600" />
              Register Nasabah
            </Link>
          </div>

          {/* Hari ini di Cabang */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-900">
                Hari ini di {branch.nama}
              </h3>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                  branch.statusAktif
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Clock className="w-3 h-3" />
                {branch.statusAktif ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Setoran dicatat</span>
                <span className="text-base font-extrabold text-slate-900">
                  {todaySummary.setoranCount}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Berat ditimbang</span>
                <span className="text-base font-extrabold text-slate-900">
                  {todaySummary.totalBeratKg.toLocaleString('id-ID', {
                    maximumFractionDigits: 2,
                  })}{' '}
                  kg
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Nilai setoran</span>
                <span className="text-base font-extrabold text-slate-900">
                  {formatRupiah(todaySummary.totalNilaiSetoran)}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Penarikan tunai</span>
                <span className="text-base font-extrabold text-slate-900">
                  {formatRupiah(todaySummary.totalPenarikanTunai)}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-1.5 text-[11px] text-slate-400 pt-1">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>Rekap otomatis dari seluruh transaksi hari ini di {branch.nama}.</span>
            </div>
          </div>

          {/* Harga per kg */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div>
              <h3 className="font-bold text-sm text-slate-900">Harga per kg</h3>
              <p className="text-[11px] text-slate-400">
                {latestPriceDate !== '-'
                  ? `Diperbarui ${latestPriceDate}. Diatur oleh admin.`
                  : 'Diatur oleh admin pusat.'}
              </p>
            </div>

            {wastePrices.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Belum ada daftar harga sampah aktif.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 text-xs">
                {wastePrices.map((item) => (
                  <div key={item.id} className="py-2 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-md bg-emerald-50 text-emerald-700 flex items-center justify-center">
                        <Package className="w-3.5 h-3.5" />
                      </span>
                      <span className="text-slate-700 font-medium">{item.nama}</span>
                    </div>
                    <span className="font-bold text-slate-900">
                      {formatRupiah(item.harga)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}