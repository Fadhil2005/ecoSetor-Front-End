import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Scale,
  Banknote,
  BookOpen,
  Calendar,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
} from 'lucide-react';
import NasabahLayout, { NasabahPageBanner } from '../../layouts/NasabahLayout';
import { useNasabahData } from '../../context/NasabahDataContext';
import { formatRupiah, formatKg } from '../../utils/formatters';

const PERIOD_OPTIONS = [
  { id: '3months', label: '3 bulan terakhir (24 Agu sampai 23 Nov 2026)', maxMonths: 3 },
  { id: '1month', label: '1 bulan terakhir (24 Okt sampai 23 Nov 2026)', maxMonths: 1 },
  { id: 'all', label: 'Semua periode (Mei sampai Nov 2026)', maxMonths: 12 },
];

const ITEMS_PER_PAGE = 8;

function getKindBadgeClasses(trx) {
  if (trx.type === 'setoran') {
    return 'bg-eco-soft text-eco-primary';
  }
  if (trx.subType === 'cash') {
    return 'bg-white text-gray-700 border border-gray-300';
  }
  return 'bg-gray-100 text-gray-700';
}

export default function Riwayat() {
  const { data, loading } = useNasabahData();
  const navigate = useNavigate();

  const [typeFilter, setTypeFilter] = useState('all'); // 'all' | 'setoran' | 'pencairan'
  const [periodId, setPeriodId] = useState('3months');
  const [currentPage, setCurrentPage] = useState(1);

  const selectedPeriod =
    PERIOD_OPTIONS.find((p) => p.id === periodId) || PERIOD_OPTIONS[0];

  const periodTransactions = useMemo(() => {
    if (!data) return [];
    return data.transactions.filter(
      (trx) => (trx.periodMonths || 1) <= selectedPeriod.maxMonths
    );
  }, [data, selectedPeriod]);

  const filteredTransactions = useMemo(() => {
    return periodTransactions.filter((trx) =>
      typeFilter === 'all' ? true : trx.type === typeFilter
    );
  }, [periodTransactions, typeFilter]);

  // Ringkasan sesuai periode aktif
  const summary = useMemo(() => {
    const deposits = periodTransactions.filter((t) => t.type === 'setoran');
    const withdrawals = periodTransactions.filter((t) => t.type === 'pencairan');

    const totalDeposit = deposits.reduce((acc, t) => acc + Math.abs(t.amount), 0);
    const totalWeight = deposits.reduce((acc, t) => acc + (t.weightKg || 0), 0);
    const totalBonus = deposits.reduce((acc, t) => acc + (t.bonusAmount || 0), 0);

    const totalWithdrawal = withdrawals.reduce((acc, t) => acc + Math.abs(t.amount), 0);
    const hasCash = withdrawals.some((t) => t.subType === 'cash');
    const hasBank = withdrawals.some((t) => t.subType !== 'cash');
    const withdrawalMethodsText =
      hasCash && hasBank
        ? 'tunai dan ke rekening'
        : hasCash
        ? 'tunai di cabang'
        : hasBank
        ? 'ke rekening'
        : 'belum ada pencairan';

    const oldestInPeriod = periodTransactions[periodTransactions.length - 1];
    const startSaldo =
      oldestInPeriod?.balanceBefore ?? data?.profile?.saldoAwalPeriode ?? 0;

    return {
      totalDeposit,
      depositCount: deposits.length,
      totalWeight,
      totalBonus,
      totalWithdrawal,
      withdrawalCount: withdrawals.length,
      withdrawalMethodsText,
      startSaldo,
    };
  }, [periodTransactions, data]);

  if (loading || !data) {
    return (
      <NasabahLayout>
        <div className="max-w-6xl mx-auto px-5 py-16 text-sm text-gray-500">
          Memuat riwayat transaksi...
        </div>
      </NasabahLayout>
    );
  }

  const totalItems = filteredTransactions.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedRows = filteredTransactions.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const handleChangeFilter = (nextFilter) => {
    setTypeFilter(nextFilter);
    setCurrentPage(1);
  };

  const handleChangePeriod = (nextPeriod) => {
    setPeriodId(nextPeriod);
    setCurrentPage(1);
  };

  const handleRowClick = (trx) => {
    if (trx.type === 'pencairan' && trx.status === 'Diproses') {
      navigate(`/nasabah/pencairan/${trx.id}`);
      return;
    }
    navigate(`/nasabah/riwayat/${trx.id}`);
  };

  return (
    <NasabahLayout>
      <NasabahPageBanner>
        <h1 className="text-2xl sm:text-3xl font-bold">Riwayat transaksi</h1>
        <p className="text-sm text-emerald-100/80 mt-1">
          Cocokkan setiap setoran, bonus, dan pencairan, seperti membaca buku tabungan.
        </p>
      </NasabahPageBanner>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 space-y-6">
        {/* Baris Filter Jenis & Periode */}
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="inline-flex bg-white border border-gray-200 rounded-xl p-1 text-xs font-semibold self-start">
            {[
              { id: 'all', label: 'Semua' },
              { id: 'setoran', label: 'Setoran' },
              { id: 'pencairan', label: 'Pencairan' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleChangeFilter(tab.id)}
                className={`px-4 py-2 rounded-lg transition ${
                  typeFilter === tab.id
                    ? 'bg-eco-soft text-eco-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div>
            <label
              htmlFor="period-select"
              className="block text-xs font-medium text-gray-600 mb-1.5"
            >
              Periode
            </label>
            <div className="relative inline-block w-full sm:w-auto">
              <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                id="period-select"
                value={periodId}
                onChange={(e) => handleChangePeriod(e.target.value)}
                className="appearance-none w-full sm:w-auto pl-10 pr-10 py-2.5 text-xs sm:text-sm font-medium text-gray-800 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-eco-primary/20 focus:border-eco-primary cursor-pointer"
              >
                {PERIOD_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Kartu Ringkasan 3 Kolom */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-100">
          {/* Total Setoran */}
          <div className="p-6">
            <div className="flex items-center gap-2.5 text-xs font-medium text-gray-500">
              <span className="w-7 h-7 rounded-lg bg-eco-soft text-eco-primary flex items-center justify-center">
                <Scale className="w-3.5 h-3.5" />
              </span>
              <span>Total setoran</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-3 tracking-tight">
              {formatRupiah(summary.totalDeposit)}
            </p>
            <p className="text-xs text-gray-500 mt-1.5">
              {summary.depositCount} setoran, {formatKg(summary.totalWeight)}
              {summary.totalBonus > 0 ? `, termasuk bonus ${formatRupiah(summary.totalBonus)}` : ''}
            </p>
          </div>

          {/* Total Pencairan */}
          <div className="p-6">
            <div className="flex items-center gap-2.5 text-xs font-medium text-gray-500">
              <span className="w-7 h-7 rounded-lg bg-[#FEF6DF] text-[#946800] flex items-center justify-center">
                <Banknote className="w-3.5 h-3.5" />
              </span>
              <span>Total pencairan</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-3 tracking-tight">
              {formatRupiah(summary.totalWithdrawal)}
            </p>
            <p className="text-xs text-gray-500 mt-1.5">
              {summary.withdrawalCount} kali, {summary.withdrawalMethodsText}
            </p>
          </div>

          {/* Saldo Sekarang */}
          <div className="p-6">
            <div className="flex items-center gap-2.5 text-xs font-medium text-gray-500">
              <span className="w-7 h-7 rounded-lg bg-[#FEF6DF] text-[#946800] flex items-center justify-center">
                <BookOpen className="w-3.5 h-3.5" />
              </span>
              <span>Saldo sekarang</span>
            </div>
            <p className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-3 tracking-tight">
              {formatRupiah(data.profile.saldo)}
            </p>
            <p className="text-xs text-gray-500 mt-1.5">
              Saldo awal periode {formatRupiah(summary.startSaldo)}
            </p>
          </div>
        </div>

        {/* Tabel Riwayat Transaksi */}
        <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/90 border-b border-gray-200/80 text-xs font-semibold text-gray-500">
                  <th className="py-3.5 px-5 whitespace-nowrap">Tanggal</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">No. transaksi</th>
                  <th className="py-3.5 px-4 whitespace-nowrap">Jenis</th>
                  <th className="py-3.5 px-4">Rincian</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Nominal</th>
                  <th className="py-3.5 px-4 text-right whitespace-nowrap">Saldo setelahnya</th>
                  <th className="py-3.5 pr-5 w-8" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                {paginatedRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-gray-500">
                      Belum ada transaksi pada filter dan periode ini.
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((trx) => {
                    const isDeposit = trx.type === 'setoran';
                    const detailHref =
                      trx.type === 'pencairan' && trx.status === 'Diproses'
                        ? `/nasabah/pencairan/${trx.id}`
                        : `/nasabah/riwayat/${trx.id}`;

                    return (
                      <tr
                        key={trx.id}
                        onClick={() => handleRowClick(trx)}
                        className="hover:bg-gray-50/80 transition cursor-pointer group"
                      >
                        <td className="py-4 px-5 text-gray-700 whitespace-nowrap">
                          {trx.dateText}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <Link
                            to={detailHref}
                            onClick={(e) => e.stopPropagation()}
                            className="font-semibold text-eco-primary underline underline-offset-2 hover:text-eco-hover"
                          >
                            {trx.id}
                          </Link>
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getKindBadgeClasses(
                              trx
                            )}`}
                          >
                            {trx.kindLabel || (isDeposit ? 'Setoran' : 'Pencairan')}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-gray-600 min-w-[220px]">
                          {trx.detailText || trx.subtitle}
                        </td>
                        <td
                          className={`py-4 px-4 text-right font-bold whitespace-nowrap ${
                            isDeposit ? 'text-eco-primary' : 'text-gray-900'
                          }`}
                        >
                          {isDeposit ? '+' : '-'}
                          {formatRupiah(trx.amount)}
                        </td>
                        <td className="py-4 px-4 text-right font-medium text-gray-800 whitespace-nowrap">
                          {formatRupiah(trx.balanceAfter)}
                        </td>
                        <td className="py-4 pr-5 text-right text-gray-400 group-hover:text-eco-primary transition">
                          <ChevronRight className="w-4 h-4 inline-block" />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Footer Paginasi */}
          {totalItems > 0 && (
            <div className="px-5 py-4 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
              <span>
                Menampilkan {startIndex + 1} sampai{' '}
                {Math.min(startIndex + ITEMS_PER_PAGE, totalItems)} dari {totalItems} transaksi
              </span>

              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  aria-label="Halaman sebelumnya"
                  className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((page) => (
                  <button
                    key={page}
                    type="button"
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-lg text-xs font-semibold border transition ${
                      safePage === page
                        ? 'bg-eco-soft text-eco-primary border-eco-primary/40'
                        : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={safePage === totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Halaman berikutnya"
                  className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </NasabahLayout>
  );
}