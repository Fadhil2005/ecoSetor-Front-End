import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  FileText,
  Users,
  Clock,
  ChevronRight,
  Calendar,
  Package,
} from 'lucide-react';
import { fetchRingkasanAdmin } from '../../services/adminPusatService';
import { formatRupiah } from '../../utils/formatters';

const RENTANG_OPTIONS = [
  { label: '4 minggu', weeks: 4 },
  { label: '8 minggu', weeks: 8 },
  { label: '3 bulan', weeks: 12 },
];

function getTodayLabel() {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());
}

export default function Ringkasan() {
  const [selectedCabang, setSelectedCabang] = useState('all');
  const [rentangWeeks, setRentangWeeks] = useState(8);
  const [modeBerat, setModeBerat] = useState('Grafik');
  const [modeUang, setModeUang] = useState('Grafik');

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRingkasan = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchRingkasanAdmin({
        cabangId: selectedCabang,
        weeks: rentangWeeks,
      });
      setData(res);
    } catch (err) {
      console.error('Gagal memuat ringkasan:', err);
      setError(err.message || 'Gagal memuat data ringkasan.');
    } finally {
      setLoading(false);
    }
  }, [selectedCabang, rentangWeeks]);

  useEffect(() => {
    loadRingkasan();
  }, [loadRingkasan]);

  const cabangList = data?.cabangList || [];
  const aktivitasPengurus = data?.aktivitasPengurus || [];
  const trenMingguan = data?.trenMingguan || [];
  const komposisiSampah = data?.komposisiSampah || [];
  const vp = data?.voucherDanPencairan || {
    voucher_terpakai: 0,
    bonus_dibayar: 0,
    pengajuan_pencairan: 0,
    nominal_pencairan: 0,
    perlu_persetujuan: 0,
  };

  const selectedCabangObj = useMemo(() => {
    if (selectedCabang === 'all') return null;
    return cabangList.find((c) => c.id === selectedCabang) || null;
  }, [cabangList, selectedCabang]);

  const nasabahSummary = useMemo(() => {
    if (selectedCabangObj) {
      return {
        aktif: selectedCabangObj.nasabahAktif,
        nonaktif: selectedCabangObj.nasabahNonaktif + selectedCabangObj.nasabahMenunggu,
        totalSaldo: selectedCabangObj.totalSaldo,
      };
    }
    return cabangList.reduce(
      (acc, c) => ({
        aktif: acc.aktif + c.nasabahAktif,
        nonaktif: acc.nonaktif + c.nasabahNonaktif + c.nasabahMenunggu,
        totalSaldo: acc.totalSaldo + c.totalSaldo,
      }),
      { aktif: 0, nonaktif: 0, totalSaldo: 0 }
    );
  }, [cabangList, selectedCabangObj]);

  const totalNasabahAktifSemuaCabang = useMemo(
    () => cabangList.reduce((sum, c) => sum + c.nasabahAktif, 0),
    [cabangList]
  );

  const maxBerat = useMemo(
    () => Math.max(1, ...trenMingguan.map((w) => w.berat)),
    [trenMingguan]
  );

  const maxNominal = useMemo(
    () =>
      Math.max(
        1,
        ...trenMingguan.map((w) => Math.max(w.setoranRp, w.penarikanRp))
      ),
    [trenMingguan]
  );

  const rentangLabel =
    RENTANG_OPTIONS.find((r) => r.weeks === rentangWeeks)?.label || '8 minggu';
  const scopeLabel = selectedCabangObj ? selectedCabangObj.nama : 'Semua cabang';
  const selisihSaldoPeriode =
    (data?.totalSetoranRpPeriode || 0) - (data?.totalPenarikanRpPeriode || 0);

  const getBadgeStyle = (tipe) => {
    if (tipe === 'open') return 'bg-emerald-100 text-emerald-800';
    if (tipe === 'scheduled') return 'bg-amber-100 text-amber-800';
    return 'bg-slate-100 text-slate-600';
  };

  if (loading && !data) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat ringkasan operasional EcoSetor...
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-6 text-center space-y-3">
        <p className="text-sm text-red-600 font-medium">{error}</p>
        <button
          type="button"
          onClick={loadRingkasan}
          className="px-4 py-2 rounded-xl bg-[#123721] text-white text-xs font-semibold"
        >
          Muat ulang
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Ringkasan EcoSetor</h1>
          <p className="text-sm text-slate-500 mt-0.5">{getTodayLabel()}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={selectedCabang}
              onChange={(e) => setSelectedCabang(e.target.value)}
              className="pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            >
              <option value="all">Semua cabang</option>
              {cabangList.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nama}
                </option>
              ))}
            </select>
          </div>

          <Link
            to="/admin-pusat/laporan"
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-sm font-medium text-slate-700 transition-colors"
          >
            <FileText className="w-4 h-4 text-slate-500" />
            Buka Laporan
          </Link>
        </div>
      </div>

      {/* Row 1: Kegiatan hari ini & Nasabah */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Kegiatan hari ini */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <h2 className="font-bold text-slate-900">
              Kegiatan hari ini di {scopeLabel}
            </h2>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-medium">
              <Clock className="w-3.5 h-3.5" />
              {selectedCabangObj
                ? selectedCabangObj.statusAktif
                  ? 'Cabang aktif'
                  : 'Cabang nonaktif'
                : `${cabangList.filter((c) => c.statusAktif).length} cabang aktif`}
            </span>
          </div>

          {aktivitasPengurus.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
              Belum ada pengurus aktif yang terdaftar untuk {scopeLabel}.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-100">
              {aktivitasPengurus.slice(0, 2).map((pg, idx) => (
                <div key={pg.id} className={idx === 1 ? 'pt-4 md:pt-0 md:pl-6' : 'pt-2 md:pt-0'}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center justify-center shrink-0">
                      {pg.inisial}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {pg.nama}
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-medium">
                        Pengurus · {pg.namaCabang}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <div className="text-lg font-bold text-slate-900">{pg.jumlahSetoran}</div>
                      <div className="text-xs text-slate-500">setoran</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-slate-900">
                        {pg.totalBeratKg.toFixed(1).replace('.', ',')} kg
                      </div>
                      <div className="text-xs text-slate-500">ditimbang</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-slate-900">
                        {formatRupiah(pg.totalNilaiSetoran)}
                      </div>
                      <div className="text-xs text-slate-500">nilai setoran</div>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {pg.terakhirSetoran
                        ? `Terakhir mencatat pukul ${pg.terakhirSetoran}`
                        : pg.terakhirPenarikan
                          ? `Terakhir memproses pukul ${pg.terakhirPenarikan}`
                          : 'Belum ada transaksi hari ini'}
                    </span>
                    {pg.jumlahPenarikan > 0 && (
                      <span className="text-amber-700 font-medium">
                        {pg.jumlahPenarikan} tarik tunai ({formatRupiah(pg.totalPenarikan)})
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Nasabah Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <h2 className="font-bold text-slate-900">Nasabah</h2>
            </div>

            <div className="flex items-baseline gap-6 mb-3">
              <div>
                <div className="text-3xl font-bold text-slate-900">{nasabahSummary.aktif}</div>
                <div className="text-xs text-slate-500 mt-0.5">aktif</div>
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{nasabahSummary.nonaktif}</div>
                <div className="text-xs text-slate-500 mt-0.5">nonaktif / menunggu</div>
              </div>
            </div>

            <p className="text-xs text-slate-500">
              Total saldo nasabah ({scopeLabel}):{' '}
              <span className="font-semibold text-slate-700">
                {formatRupiah(nasabahSummary.totalSaldo)}
              </span>
            </p>
          </div>

          <Link
            to="/admin-pusat/nasabah"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Kelola data nasabah
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Row 2: Semua cabang minggu ini & Voucher dan pencairan */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="font-bold text-slate-900">Semua cabang minggu ini</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {totalNasabahAktifSemuaCabang} nasabah aktif di {cabangList.length} cabang
              </p>
            </div>
            <Link
              to="/admin-pusat/cabang"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Kelola cabang
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {cabangList.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              Belum ada data cabang terdaftar.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                    <th className="py-2.5">Cabang</th>
                    <th className="py-2.5 text-right">Nasabah aktif</th>
                    <th className="py-2.5 text-right">Setoran minggu ini</th>
                    <th className="py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {cabangList.map((cab) => (
                    <tr key={cab.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-slate-800">{cab.nama}</div>
                        <div className="text-xs text-slate-400">{cab.alamat}</div>
                      </td>
                      <td className="py-3 text-right font-medium text-slate-700">
                        {cab.nasabahAktif}
                      </td>
                      <td className="py-3 text-right font-semibold text-slate-800">
                        {cab.setoranMingguIniKg.toFixed(1).replace('.', ',')} kg
                      </td>
                      <td className="py-3 text-right">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium ${getBadgeStyle(
                            cab.statusTipe
                          )}`}
                        >
                          {cab.statusHariIni}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Voucher dan pencairan */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="font-bold text-slate-900">Voucher dan pencairan</h2>
            <p className="text-xs text-slate-400 mt-0.5 mb-4">Minggu ini di {scopeLabel}</p>

            <div className="divide-y divide-slate-100 text-sm">
              <div className="py-3 flex items-center justify-between">
                <span className="text-slate-600">Voucher terpakai</span>
                <span className="font-bold text-slate-900">{vp.voucher_terpakai} kali</span>
              </div>
              <div className="py-3 flex items-center justify-between">
                <span className="text-slate-600">Bonus dibayar</span>
                <span className="font-bold text-slate-900">
                  {formatRupiah(vp.bonus_dibayar)}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between">
                <span className="text-slate-600">Pengajuan pencairan</span>
                <span className="font-bold text-slate-900">
                  {vp.pengajuan_pencairan} kali, {formatRupiah(vp.nominal_pencairan)}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between">
                <span className="text-slate-600">Perlu persetujuan</span>
                {vp.perlu_persetujuan > 0 ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold">
                    <Clock className="w-3 h-3" />
                    {vp.perlu_persetujuan} pengajuan
                  </span>
                ) : (
                  <span className="text-xs font-semibold text-emerald-700">Semua beres</span>
                )}
              </div>
            </div>
          </div>

          <Link
            to="/admin-pusat/voucher"
            className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
          >
            Kelola voucher
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Filter Timeframe */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200/80">
          {RENTANG_OPTIONS.map((opt) => (
            <button
              key={opt.weeks}
              type="button"
              onClick={() => setRentangWeeks(opt.weeks)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                rentangWeeks === opt.weeks
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
          <Calendar className="w-3.5 h-3.5" />
          <span>
            {rentangLabel} terakhir ({data?.rangeLabel || '-'})
          </span>
        </div>
      </div>

      {/* Row 3: Sampah terkumpul & Berat sampah per minggu */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-[#164A2C] text-white rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden min-h-[230px]">
          <div>
            <div className="text-sm text-emerald-100/85 font-medium">Sampah terkumpul</div>
            <div className="text-4xl font-bold mt-2 tracking-tight">
              {(data?.totalBeratPeriode || 0).toFixed(1).replace('.', ',')} kg
            </div>
            <div className="text-xs text-emerald-200/80 mt-1.5">
              dari {data?.totalSetoranCountPeriode || 0} setoran dalam {rentangLabel}
            </div>
          </div>
          <div className="self-end mt-6 w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center">
            <Package className="w-8 h-8 text-amber-300" />
          </div>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-start justify-between gap-2 mb-5">
            <div>
              <h2 className="font-bold text-slate-900">Berat sampah per minggu</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Minggu dimulai hari Senin. Minggu ini masih berjalan.
              </p>
            </div>
            <div className="inline-flex bg-slate-100 p-0.5 rounded-lg">
              {['Grafik', 'Tabel'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModeBerat(m)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                    modeBerat === m
                      ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {modeBerat === 'Grafik' ? (
            <>
              <div className="h-48 flex items-end justify-between gap-2 sm:gap-3 pt-6 px-2 border-b border-slate-100">
                {trenMingguan.map((item) => {
                  const heightPct =
                    item.berat > 0
                      ? Math.max(6, Math.round((item.berat / maxBerat) * 100))
                      : 0;
                  const showLabel =
                    item.berat > 0 && (item.berat === maxBerat || item.berjalan);
                  return (
                    <div
                      key={item.weekStart}
                      className="flex-1 flex flex-col items-center h-full justify-end"
                      title={`${item.minggu}: ${item.berat.toFixed(1).replace('.', ',')} kg`}
                    >
                      {showLabel && (
                        <span className="text-[10px] sm:text-[11px] font-semibold text-slate-700 mb-1 whitespace-nowrap">
                          {item.berat.toFixed(1).replace('.', ',')} kg
                        </span>
                      )}
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-3 sm:w-4 rounded-t-md transition-all ${
                          item.berjalan ? 'bg-emerald-300' : 'bg-[#267A47]'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between gap-2 sm:gap-3 px-2 pt-2 text-[10px] sm:text-[11px] text-slate-400">
                {trenMingguan.map((item) => (
                  <div key={item.weekStart} className="flex-1 text-center leading-tight">
                    {item.minggu}
                    {item.berjalan && <div className="text-[10px]">berjalan</div>}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b text-slate-400">
                  <th className="py-2">Minggu</th>
                  <th className="py-2 text-right">Setoran</th>
                  <th className="py-2 text-right">Berat Terkumpul</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trenMingguan.map((item) => (
                  <tr key={item.weekStart}>
                    <td className="py-1.5 font-medium">
                      {item.minggu} {item.berjalan ? '(berjalan)' : ''}
                    </td>
                    <td className="py-1.5 text-right text-slate-600">
                      {item.jumlahSetoran} kali
                    </td>
                    <td className="py-1.5 text-right font-semibold">
                      {item.berat.toFixed(1).replace('.', ',')} kg
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Row 4: Uang setoran & penarikan + Komposisi sampah */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h2 className="font-bold text-slate-900">Uang setoran dan penarikan</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Setoran {formatRupiah(data?.totalSetoranRpPeriode || 0)}, penarikan{' '}
                {formatRupiah(data?.totalPenarikanRpPeriode || 0)}. Selisih saldo{' '}
                {selisihSaldoPeriode >= 0
                  ? `+${formatRupiah(selisihSaldoPeriode)}`
                  : `−${formatRupiah(Math.abs(selisihSaldoPeriode))}`}
                .
              </p>
            </div>
            <div className="inline-flex bg-slate-100 p-0.5 rounded-lg">
              {['Grafik', 'Tabel'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setModeUang(m)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold ${
                    modeUang === m
                      ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                      : 'text-slate-500'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-slate-600 mb-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#267A47]" />
              Nilai setoran
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#EAB308]" />
              Penarikan
            </span>
          </div>

          {modeUang === 'Grafik' ? (
            <>
              <div className="h-44 flex items-end justify-between gap-2 sm:gap-3 pt-4 px-2 border-b border-slate-100">
                {trenMingguan.map((item) => {
                  const hSetor =
                    item.setoranRp > 0
                      ? Math.max(6, Math.round((item.setoranRp / maxNominal) * 100))
                      : 0;
                  const hTarik =
                    item.penarikanRp > 0
                      ? Math.max(6, Math.round((item.penarikanRp / maxNominal) * 100))
                      : 0;
                  return (
                    <div
                      key={item.weekStart}
                      className="flex-1 flex items-end justify-center gap-1 h-full"
                      title={`${item.minggu} — Setoran: ${formatRupiah(
                        item.setoranRp
                      )}, Penarikan: ${formatRupiah(item.penarikanRp)}`}
                    >
                      <div
                        style={{ height: `${hSetor}%` }}
                        className={`w-2 sm:w-2.5 rounded-t-xs ${
                          item.berjalan ? 'bg-emerald-300' : 'bg-[#267A47]'
                        }`}
                      />
                      <div
                        style={{ height: `${hTarik}%` }}
                        className={`w-2 sm:w-2.5 rounded-t-xs ${
                          item.berjalan ? 'bg-amber-200' : 'bg-[#EAB308]'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="flex justify-between gap-2 sm:gap-3 px-2 pt-2 text-[10px] sm:text-[11px] text-slate-400">
                {trenMingguan.map((item) => (
                  <div key={item.weekStart} className="flex-1 text-center">
                    {item.minggu}
                  </div>
                ))}
              </div>
            </>
          ) : (
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b text-slate-400">
                  <th className="py-2">Minggu</th>
                  <th className="py-2 text-right">Setoran</th>
                  <th className="py-2 text-right">Penarikan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {trenMingguan.map((item) => (
                  <tr key={item.weekStart}>
                    <td className="py-1.5 font-medium">{item.minggu}</td>
                    <td className="py-1.5 text-right">{formatRupiah(item.setoranRp)}</td>
                    <td className="py-1.5 text-right">{formatRupiah(item.penarikanRp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Komposisi sampah */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <h2 className="font-bold text-slate-900">Komposisi sampah</h2>
          <p className="text-xs text-slate-400 mt-0.5 mb-5">
            Berat per kategori, total{' '}
            {(data?.totalBeratPeriode || 0).toFixed(1).replace('.', ',')} kg
          </p>

          {komposisiSampah.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
              Belum ada setoran sampah dalam {rentangLabel} terakhir.
            </div>
          ) : (
            <div className="space-y-4">
              {komposisiSampah.map((w) => (
                <div key={w.id}>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-slate-700">{w.kategori}</span>
                    <div>
                      <span className="font-bold text-slate-900">
                        {w.berat.toFixed(1).replace('.', ',')} kg
                      </span>
                      <span className="text-slate-400 ml-1.5">{w.persen}%</span>
                    </div>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${Math.min(100, Math.max(4, w.persen))}%` }}
                      className="h-full bg-[#267A47] rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}