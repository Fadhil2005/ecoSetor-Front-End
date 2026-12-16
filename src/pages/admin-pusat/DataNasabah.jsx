import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  Wallet,
  Search,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  X,
  Power,
  AlertCircle,
} from 'lucide-react';
import {
  fetchNasabahAdmin,
  fetchCabangAdmin,
  updateNasabahStatusAdmin,
} from '../../services/adminPusatService';
import { formatRupiah } from '../../utils/formatters';

const PAGE_SIZE = 10;

function getInitials(name) {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'NS';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

function formatDateIndo(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export default function DataNasabah() {
  const [nasabahList, setNasabahList] = useState([]);
  const [cabangList, setCabangList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [tabFilter, setTabFilter] = useState('Semua');
  const [cabangFilter, setCabangFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [selectedDetail, setSelectedDetail] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [nasabahRows, cabangRows] = await Promise.all([
        fetchNasabahAdmin(cabangFilter),
        fetchCabangAdmin(),
      ]);
      setNasabahList(nasabahRows);
      setCabangList(cabangRows);
    } catch (err) {
      setError(err.message || 'Gagal memuat data nasabah.');
    } finally {
      setLoading(false);
    }
  }, [cabangFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    setPage(1);
  }, [search, tabFilter, cabangFilter]);

  const stats = useMemo(() => {
    let aktif = 0;
    let menunggu = 0;
    let nonaktif = 0;
    let totalSaldo = 0;
    nasabahList.forEach((n) => {
      if (n.status === 'aktif') aktif += 1;
      else if (n.status === 'menunggu_aktivasi') menunggu += 1;
      else nonaktif += 1;
      totalSaldo += Number(n.saldo || 0);
    });
    return { aktif, menunggu, nonaktif, totalSaldo };
  }, [nasabahList]);

  const filteredData = useMemo(() => {
    const q = search.trim().toLowerCase();
    return nasabahList.filter((n) => {
      const matchSearch =
        !q ||
        (n.nama_lengkap || '').toLowerCase().includes(q) ||
        (n.nomor_nasabah || '').toLowerCase().includes(q) ||
        (n.alamat || '').toLowerCase().includes(q) ||
        (n.nomor_hp || '').toLowerCase().includes(q);

      if (tabFilter === 'Menunggu aktivasi') {
        return matchSearch && n.status === 'menunggu_aktivasi';
      }
      if (tabFilter === 'Nonaktif') {
        return matchSearch && n.status === 'nonaktif';
      }
      return matchSearch;
    });
  }, [nasabahList, search, tabFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredData.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedData = filteredData.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const cabangLabel =
    cabangFilter === 'all'
      ? 'semua cabang'
      : cabangList.find((c) => String(c.id_cabang) === String(cabangFilter))
          ?.nama_cabang || 'cabang terpilih';

  const handleToggleStatus = async (nasabah, targetStatus) => {
    setUpdatingStatus(true);
    try {
      await updateNasabahStatusAdmin(nasabah.id_nasabah, targetStatus);
      await loadData();
      setSelectedDetail((prev) =>
        prev && prev.id_nasabah === nasabah.id_nasabah
          ? { ...prev, status: targetStatus }
          : prev
      );
    } catch (err) {
      setError(err.message || 'Gagal mengubah status nasabah.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading && nasabahList.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat data nasabah EcoSetor...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Data nasabah</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {nasabahList.length} nasabah terdaftar di {cabangLabel}. Pendaftaran nasabah baru dilakukan oleh pengurus di masing-masing cabang.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <Users className="w-4 h-4" />
            </span>
            Nasabah aktif
          </div>
          <div className="text-3xl font-bold text-slate-900">{stats.aktif}</div>
          <div className="text-xs text-slate-400 mt-1">Bisa masuk, setor, dan menabung</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <UserCheck className="w-4 h-4" />
            </span>
            Menunggu aktivasi
          </div>
          <div className="text-3xl font-bold text-slate-900">{stats.menunggu}</div>
          <div className="text-xs text-slate-400 mt-1">Belum menyelesaikan aktivasi akun</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Wallet className="w-4 h-4" />
            </span>
            Total saldo nasabah
          </div>
          <div className="text-3xl font-bold text-slate-900">
            {formatRupiah(stats.totalSaldo)}
          </div>
          <div className="text-xs text-slate-400 mt-1">Total saldo di {cabangLabel}</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama, nomor nasabah, atau HP"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/20"
            />
          </div>

          <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200">
            {[
              { key: 'Semua', label: `Semua (${nasabahList.length})` },
              { key: 'Menunggu aktivasi', label: `Menunggu aktivasi (${stats.menunggu})` },
              { key: 'Nonaktif', label: `Nonaktif (${stats.nonaktif})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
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
            <option value="all">Semua cabang</option>
            {cabangList.map((c) => (
              <option key={c.id_cabang} value={String(c.id_cabang)}>
                {c.nama_cabang}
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
                <th className="py-3.5 px-4">Cabang</th>
                <th className="py-3.5 px-4">Alamat</th>
                <th className="py-3.5 px-4">No. HP</th>
                <th className="py-3.5 px-4 text-right">Saldo</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {pagedData.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Tidak ada data nasabah yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                pagedData.map((row) => (
                  <tr key={row.id_nasabah} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0">
                          {getInitials(row.nama_lengkap)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">
                            {row.nama_lengkap}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {row.nomor_nasabah}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {row.nama_cabang || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 max-w-[200px] truncate">
                      {row.alamat || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono">
                      {row.nomor_hp || '-'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                      {formatRupiah(Number(row.saldo || 0))}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {row.status === 'aktif' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3 h-3" />
                          Aktif
                        </span>
                      ) : row.status === 'menunggu_aktivasi' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-medium">
                          <Clock className="w-3 h-3" />
                          Menunggu aktivasi
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-medium">
                          Nonaktif
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setSelectedDetail(row)}
                        className="px-2.5 py-1.5 font-semibold text-emerald-700 hover:bg-emerald-50 rounded-lg"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-5 py-3.5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            Menampilkan{' '}
            {filteredData.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1} sampai{' '}
            {Math.min(safePage * PAGE_SIZE, filteredData.length)} dari {filteredData.length}{' '}
            nasabah
          </div>
          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:text-slate-300 hover:bg-slate-50"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-bold">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:text-slate-300 hover:bg-slate-50"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal Detail Nasabah */}
      {selectedDetail && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-800 font-bold text-sm flex items-center justify-center">
                  {getInitials(selectedDetail.nama_lengkap)}
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">
                    {selectedDetail.nama_lengkap}
                  </h3>
                  <div className="text-xs text-slate-400">
                    {selectedDetail.nomor_nasabah} · {selectedDetail.nama_cabang || '-'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 bg-slate-50 rounded-xl p-3.5 text-center">
              <div>
                <div className="text-[11px] text-slate-400">Saldo</div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {formatRupiah(Number(selectedDetail.saldo || 0))}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Total setoran</div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {Number(selectedDetail.total_setoran || 0)} kali
                </div>
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Total berat</div>
                <div className="text-sm font-bold text-slate-900 mt-0.5">
                  {Number(selectedDetail.total_berat_kg || 0)
                    .toFixed(1)
                    .replace('.', ',')}{' '}
                  kg
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2 flex justify-between gap-4">
                <span className="text-slate-400">Username</span>
                <span className="font-semibold text-slate-800">
                  {selectedDetail.username || '-'}
                </span>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <span className="text-slate-400">NIK</span>
                <span className="font-mono text-slate-800">{selectedDetail.nik || '-'}</span>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <span className="text-slate-400">No. HP</span>
                <span className="font-mono text-slate-800">
                  {selectedDetail.nomor_hp || '-'}
                </span>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <span className="text-slate-400">Alamat</span>
                <span className="text-slate-800 text-right">
                  {selectedDetail.alamat || '-'}
                </span>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <span className="text-slate-400">Tanggal bergabung</span>
                <span className="text-slate-800">
                  {formatDateIndo(selectedDetail.tanggal_bergabung)}
                </span>
              </div>
              <div className="py-2 flex justify-between gap-4">
                <span className="text-slate-400">Terakhir setor</span>
                <span className="text-slate-800">
                  {formatDateIndo(selectedDetail.terakhir_setor)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
              {selectedDetail.status === 'aktif' ? (
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleToggleStatus(selectedDetail, 'nonaktif')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-rose-200 text-rose-700 hover:bg-rose-50 disabled:opacity-60 rounded-xl text-xs font-semibold"
                >
                  <Power className="w-3.5 h-3.5" />
                  {updatingStatus ? 'Memproses...' : 'Nonaktifkan Akun'}
                </button>
              ) : selectedDetail.status === 'nonaktif' ? (
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleToggleStatus(selectedDetail, 'aktif')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#237A46] hover:bg-[#1B6137] disabled:opacity-60 text-white rounded-xl text-xs font-semibold"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {updatingStatus ? 'Memproses...' : 'Aktifkan Kembali'}
                </button>
              ) : (
                <span className="text-[11px] text-amber-700">
                  Menunggu nasabah mengaktifkan akun dengan token aktivasi.
                </span>
              )}

              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}