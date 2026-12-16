import React, { useMemo, useState } from 'react';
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
import { usePengurusData } from '../../context/PengurusDataContext';
import { formatRupiah } from '../../utils/formatters';

const PAGE_SIZE = 10;

function isToday(dateObj) {
  if (!dateObj) return false;
  const now = new Date();
  return (
    dateObj.getFullYear() === now.getFullYear() &&
    dateObj.getMonth() === now.getMonth() &&
    dateObj.getDate() === now.getDate()
  );
}

export default function RiwayatTransaksi() {
  const { data, loading, error, refreshData, getTransaksiDetail } = usePengurusData();

  const [jenisTab, setJenisTab] = useState('Semua');
  const [tanggalFilter, setTanggalFilter] = useState('Semua');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [selectedBukti, setSelectedBukti] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const branchName = data?.branch?.nama || 'Cabang EcoSetor';
  const transactions = data?.transactions || [];

  const uniqueDates = useMemo(() => {
    const seen = new Set();
    const list = [];
    transactions.forEach((tx) => {
      if (tx.tanggal && tx.tanggal !== '-' && !seen.has(tx.tanggal)) {
        seen.add(tx.tanggal);
        list.push(tx.tanggal);
      }
    });
    return list;
  }, [transactions]);

  const dateFiltered = useMemo(() => {
    return transactions.filter((trx) => {
      if (tanggalFilter === 'Semua') return true;
      if (tanggalFilter === 'Hari ini') return isToday(trx.rawDate);
      return trx.tanggal === tanggalFilter;
    });
  }, [transactions, tanggalFilter]);

  const counts = useMemo(() => {
    const setoran = dateFiltered.filter((t) => t.jenis === 'Setoran');
    const penarikan = dateFiltered.filter((t) => t.jenis === 'Penarikan');
    const setoranBerhasil = setoran.filter((t) => t.status === 'berhasil');

    return {
      total: dateFiltered.length,
      setoranCount: setoran.length,
      penarikanCount: penarikan.length,
      totalBerat: setoranBerhasil.reduce((s, t) => s + Number(t.totalBerat || 0), 0),
      totalNilaiSetoran: setoranBerhasil.reduce((s, t) => s + Number(t.nominal || 0), 0),
      totalPenarikan: penarikan.reduce((s, t) => s + Math.abs(Number(t.nominal || 0)), 0),
    };
  }, [dateFiltered]);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dateFiltered.filter((trx) => {
      const matchTab = jenisTab === 'Semua' || trx.jenis === jenisTab;
      if (!matchTab) return false;
      if (!q) return true;
      return (
        trx.nasabah.toLowerCase().includes(q) ||
        trx.noNasabah.toLowerCase().includes(q) ||
        trx.noTransaksi.toLowerCase().includes(q) ||
        trx.rincian.toLowerCase().includes(q)
      );
    });
  }, [dateFiltered, jenisTab, search]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const handleOpenBukti = async (trx) => {
    setSelectedBukti(trx);
    setDetailData(null);

    if (trx.jenis === 'Setoran' && trx.transaksiId) {
      setLoadingDetail(true);
      try {
        const detail = await getTransaksiDetail(trx.transaksiId);
        setDetailData(detail);
      } catch {
        setDetailData(null);
      } finally {
        setLoadingDetail(false);
      }
    }
  };

  if (loading && !data) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat riwayat transaksi cabang...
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Riwayat transaksi</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Setoran dan tarik tunai di {branchName}. Bukti dapat dibuka dan dicetak ulang.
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
            { key: 'Semua', label: `Semua (${counts.total})` },
            { key: 'Setoran', label: `Setoran (${counts.setoranCount})` },
            { key: 'Penarikan', label: `Penarikan (${counts.penarikanCount})` },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                setJenisTab(tab.key);
                setPage(1);
              }}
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
            onChange={(e) => {
              setTanggalFilter(e.target.value);
              setPage(1);
            }}
            className="pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700"
          >
            <option value="Semua">Semua tanggal</option>
            <option value="Hari ini">Hari ini</option>
            {uniqueDates.map((tgl) => (
              <option key={tgl} value={tgl}>
                {tgl}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari nama, nomor nasabah, atau nomor nota"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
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
          <div className="text-2xl font-extrabold text-slate-900">
            {counts.setoranCount} transaksi
          </div>
          <div className="text-xs text-slate-400 mt-0.5">
            {counts.totalBerat.toLocaleString('id-ID', { maximumFractionDigits: 2 })} kg ditimbang
          </div>
        </div>

        <div className="pt-3 md:pt-0 md:pl-6">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Coins className="w-4 h-4" />
            </span>
            Nilai setoran
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {formatRupiah(counts.totalNilaiSetoran)}
          </div>
          <div className="text-xs text-slate-400 mt-0.5">Sudah masuk ke saldo nasabah</div>
        </div>

        <div className="pt-3 md:pt-0 md:pl-6">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Wallet className="w-4 h-4" />
            </span>
            Penarikan
          </div>
          <div className="text-2xl font-extrabold text-slate-900">
            {counts.penarikanCount} transaksi
          </div>
          <div className="text-xs text-slate-400 mt-0.5">
            {formatRupiah(counts.totalPenarikan)} dibayar tunai
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        {paginatedData.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
            Tidak ada transaksi yang sesuai dengan filter saat ini.
          </div>
        ) : (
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
                {paginatedData.map((trx) => {
                  const isSetoran = trx.jenis === 'Setoran';
                  const isCanceled = trx.status === 'ditolak';
                  return (
                    <tr key={trx.id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 text-slate-600">
                        <div>{trx.waktu}</div>
                        <div className="text-[10px] text-slate-400">{trx.tanggal}</div>
                      </td>
                      <td className="py-3.5 font-semibold text-slate-800">{trx.noTransaksi}</td>
                      <td className="py-3.5">
                        <div className="font-semibold text-slate-900">{trx.nasabah}</div>
                        <div className="text-[11px] text-slate-400">{trx.noNasabah}</div>
                      </td>
                      <td className="py-3.5">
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
                      <td className="py-3.5 text-slate-600">{trx.rincian}</td>
                      <td
                        className={`py-3.5 text-right font-bold ${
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
                      <td className="py-3.5 pl-4 text-slate-500">{trx.dicatatOleh}</td>
                      <td className="py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenBukti(trx)}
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
        )}

        {/* Pagination */}
        {filteredData.length > 0 && (
          <div className="flex items-center justify-between pt-2 text-xs text-slate-500">
            <span>
              Menampilkan {(currentPage - 1) * PAGE_SIZE + 1} sampai{' '}
              {Math.min(currentPage * PAGE_SIZE, filteredData.length)} dari {filteredData.length}{' '}
              transaksi
            </span>
            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:text-slate-300 hover:bg-slate-50"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <span className="px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-500 text-emerald-800 font-bold">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:text-slate-300 hover:bg-slate-50"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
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
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-slate-400">EcoSetor — {branchName}</div>
                <h3 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {selectedBukti.jenis === 'Setoran' ? 'Nota Setoran' : 'Bukti Penarikan'}
                </h3>
                <div className="text-xs font-semibold text-emerald-700">
                  {selectedBukti.noTransaksi}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedBukti(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-slate-100 text-xs border-y border-slate-100">
              <div className="py-2.5 flex justify-between gap-4">
                <span className="text-slate-500">Nasabah</span>
                <span className="font-bold text-slate-900 text-right">
                  {selectedBukti.nasabah} ({selectedBukti.noNasabah})
                </span>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <span className="text-slate-500">Waktu</span>
                <span className="font-medium text-slate-800">{selectedBukti.dateText}</span>
              </div>

              {selectedBukti.jenis === 'Setoran' ? (
                <div className="py-2.5 space-y-2">
                  <div className="text-slate-500">Rincian sampah</div>
                  {loadingDetail ? (
                    <div className="text-[11px] text-slate-400">Memuat rincian item...</div>
                  ) : detailData?.detail_setoran?.length > 0 ? (
                    <div className="space-y-1.5 bg-slate-50 p-2.5 rounded-xl">
                      {detailData.detail_setoran.map((item) => (
                        <div
                          key={item.id_detail_setoran}
                          className="flex justify-between text-[11px]"
                        >
                          <span className="text-slate-700">
                            {item.nama_jenis} ({Number(item.berat).toLocaleString('id-ID')} kg ×{' '}
                            {formatRupiah(item.harga_per_kg)})
                          </span>
                          <span className="font-semibold text-slate-900">
                            {formatRupiah(item.subtotal)}
                          </span>
                        </div>
                      ))}
                      {detailData.penggunaan_voucher && (
                        <div className="flex justify-between text-[11px] text-emerald-700 pt-1 border-t border-slate-200/70">
                          <span>Bonus ({detailData.penggunaan_voucher.nama_voucher})</span>
                          <span className="font-bold">
                            +{formatRupiah(detailData.penggunaan_voucher.bonus_dibayar)}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="font-medium text-slate-800">{selectedBukti.rincian}</div>
                  )}
                </div>
              ) : (
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-slate-500">Rincian</span>
                  <span className="font-medium text-slate-800 text-right">
                    {selectedBukti.rincian}
                  </span>
                </div>
              )}

              <div className="py-2.5 flex justify-between gap-4">
                <span className="text-slate-500">Dicatat oleh</span>
                <span className="font-medium text-slate-800">{selectedBukti.dicatatOleh}</span>
              </div>
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-600 font-medium">Nominal</span>
                <span className="text-base font-extrabold text-emerald-700">
                  {selectedBukti.nominal > 0
                    ? `+${formatRupiah(Math.abs(selectedBukti.nominal))}`
                    : `−${formatRupiah(Math.abs(selectedBukti.nominal))}`}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Printer className="w-3.5 h-3.5" />
                Cetak Ulang
              </button>
              <button
                type="button"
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