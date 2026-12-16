import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Landmark,
  Smartphone,
  CheckCircle2,
  XCircle,
  Clock,
  ShieldCheck,
  AlertCircle,
  Check,
  X,
  RotateCcw,
  RefreshCw,
  Info,
} from 'lucide-react';
import { usePengurusData } from '../../context/PengurusDataContext';

const STATUS_TABS = [
  { key: 'menunggu', label: 'Menunggu' },
  { key: 'terverifikasi', label: 'Terverifikasi' },
  { key: 'ditolak', label: 'Ditolak' },
  { key: 'semua', label: 'Semua' },
];

function StatusBadge({ status }) {
  if (status === 'terverifikasi') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
        <CheckCircle2 className="w-3 h-3" />
        Terverifikasi
      </span>
    );
  }
  if (status === 'ditolak') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[11px] font-semibold">
        <XCircle className="w-3 h-3" />
        Ditolak
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
      <Clock className="w-3 h-3" />
      Menunggu verifikasi
    </span>
  );
}

function formatRiwayatDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export default function VerifikasiRekening() {
  const {
    data,
    loading,
    error,
    refreshData,
    verifikasiRekening,
    resetVerifikasiRekening,
    getVerifikasiRekeningDetail,
  } = usePengurusData();

  const [statusFilter, setStatusFilter] = useState('menunggu');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const [modalAction, setModalAction] = useState(null); // 'terverifikasi' | 'ditolak' | 'reset' | null
  const [catatan, setCatatan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [riwayat, setRiwayat] = useState([]);
  const [loadingRiwayat, setLoadingRiwayat] = useState(false);

  const branchName = data?.branch?.nama || 'Cabang EcoSetor';
  const rekeningList = data?.verifikasiRekeningList || [];
  const nasabahList = data?.nasabahList || [];

  const nasabahMap = useMemo(() => {
    const map = new Map();
    nasabahList.forEach((n) => map.set(n.nasabahId, n));
    return map;
  }, [nasabahList]);

  const counts = useMemo(() => {
    return {
      menunggu: rekeningList.filter((r) => r.status === 'menunggu').length,
      terverifikasi: rekeningList.filter((r) => r.status === 'terverifikasi').length,
      ditolak: rekeningList.filter((r) => r.status === 'ditolak').length,
      semua: rekeningList.length,
    };
  }, [rekeningList]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rekeningList.filter((item) => {
      if (statusFilter !== 'semua' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.namaNasabah.toLowerCase().includes(q) ||
        item.nomorNasabah.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.nomorRekening.toLowerCase().includes(q) ||
        item.namaPemilik.toLowerCase().includes(q)
      );
    });
  }, [rekeningList, statusFilter, search]);

  const selectedItem = useMemo(() => {
    if (filteredList.length === 0) return null;
    return (
      filteredList.find((r) => r.rekeningId === selectedId) || filteredList[0]
    );
  }, [filteredList, selectedId]);

  const selectedNasabah = selectedItem
    ? nasabahMap.get(selectedItem.nasabahId) || null
    : null;

  useEffect(() => {
    let active = true;
    if (!selectedItem?.rekeningId) {
      setRiwayat([]);
      return undefined;
    }

    setLoadingRiwayat(true);
    getVerifikasiRekeningDetail(selectedItem.rekeningId)
      .then((detail) => {
        if (!active) return;
        setRiwayat(
          Array.isArray(detail?.riwayat_verifikasi)
            ? detail.riwayat_verifikasi
            : []
        );
      })
      .catch(() => {
        if (active) setRiwayat([]);
      })
      .finally(() => {
        if (active) setLoadingRiwayat(false);
      });

    return () => {
      active = false;
    };
  }, [selectedItem?.rekeningId, selectedItem?.status, getVerifikasiRekeningDetail]);

  const openModal = (action) => {
    setModalAction(action);
    setCatatan('');
    setFeedback({ type: '', text: '' });
  };

  const handleConfirmAction = async (e) => {
    e.preventDefault();
    if (!selectedItem || !modalAction) return;

    if (modalAction === 'ditolak' && !catatan.trim()) {
      setFeedback({
        type: 'error',
        text: 'Tuliskan alasan penolakan agar nasabah tahu data apa yang perlu diperbaiki.',
      });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      let res;
      if (modalAction === 'reset') {
        res = await resetVerifikasiRekening(selectedItem.rekeningId, catatan);
      } else {
        res = await verifikasiRekening({
          rekeningId: selectedItem.rekeningId,
          status: modalAction,
          catatan,
        });
      }

      setFeedback({
        type: 'success',
        text:
          res?.message ||
          (modalAction === 'terverifikasi'
            ? 'Rekening berhasil diverifikasi.'
            : modalAction === 'ditolak'
              ? 'Pengajuan rekening ditolak.'
              : 'Status rekening dikembalikan ke menunggu.'),
      });
      setModalAction(null);
      setCatatan('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Gagal memproses verifikasi rekening.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat daftar pengajuan rekening cabang...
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
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Verifikasi rekening</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Cocokkan nama pemilik rekening atau e-wallet nasabah {branchName} dengan nama sesuai KTP sebelum disetujui.
          </p>
        </div>
        <button
          type="button"
          onClick={() => refreshData()}
          className="self-start inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Segarkan
        </button>
      </div>

      {feedback.text && !modalAction && (
        <div
          className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Filter Tabs + Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="inline-flex flex-wrap bg-white p-1 rounded-xl border border-slate-200 gap-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 ${
                statusFilter === tab.key
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                  statusFilter === tab.key
                    ? 'bg-emerald-200/70 text-emerald-900'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {counts[tab.key]}
              </span>
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nasabah, bank/e-wallet, nomor rekening..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs"
          />
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sm text-slate-900">
              Daftar pengajuan ({filteredList.length})
            </h2>
            <span className="text-[11px] text-slate-400">
              Klik item untuk memeriksa detail
            </span>
          </div>

          {filteredList.length === 0 ? (
            <div className="py-12 px-6 text-center border border-dashed border-slate-200 rounded-2xl space-y-2">
              <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="font-bold text-sm text-slate-800">
                Tidak ada data rekening pada filter ini
              </div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Pengajuan rekening atau e-wallet baru dari nasabah cabang akan muncul otomatis di sini.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredList.map((item) => {
                const isSelected = selectedItem?.rekeningId === item.rekeningId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(item.rekeningId);
                      setFeedback({ type: '', text: '' });
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-emerald-50/60 border-emerald-500 ring-1 ring-emerald-500'
                        : 'bg-slate-50/60 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          item.jenisRekening === 'bank'
                            ? 'bg-emerald-100/80 text-emerald-800'
                            : 'bg-amber-100/80 text-amber-800'
                        }`}
                      >
                        {item.jenisRekening === 'bank' ? (
                          <Landmark className="w-5 h-5" />
                        ) : (
                          <Smartphone className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 truncate">
                            {item.namaNasabah}
                          </span>
                          <StatusBadge status={item.status} />
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5 font-medium">
                          {item.provider} · {item.nomorRekening}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          a.n. {item.namaPemilik} · {item.nomorNasabah} · {item.createdShort}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 self-start sm:self-center">
                      {item.namaCocok ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                          <Check className="w-3 h-3" />
                          Nama cocok
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
                          <AlertCircle className="w-3 h-3" />
                          Cek nama
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-bold text-base text-slate-900">Detail pemeriksaan</h2>
            {selectedItem && <StatusBadge status={selectedItem.status} />}
          </div>

          {!selectedItem ? (
            <div className="text-xs text-slate-500 py-6 leading-relaxed">
              Pilih salah satu pengajuan rekening di sebelah kiri untuk memeriksa kecocokan data dan melakukan verifikasi.
            </div>
          ) : (
            <>
              {/* Indikator Kecocokan Nama */}
              <div
                className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                  selectedItem.namaCocok
                    ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                    : 'bg-[#FAF4DE] border-amber-200 text-amber-950'
                }`}
              >
                {selectedItem.namaCocok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-bold">
                    {selectedItem.namaCocok
                      ? 'Nama pemilik sesuai dengan nama akun KTP'
                      : 'Nama pemilik berbeda dengan nama akun KTP'}
                  </div>
                  <div className="text-[11px] opacity-85 mt-0.5">
                    Akun: <strong>{selectedItem.namaNasabah}</strong> · Pemilik rekening:{' '}
                    <strong>{selectedItem.namaPemilik}</strong>
                  </div>
                </div>
              </div>

              {/* Tabel Detail */}
              <div className="divide-y divide-slate-100 text-xs">
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Nasabah</span>
                  <span className="font-bold text-slate-900 text-right">
                    {selectedItem.namaNasabah} ({selectedItem.nomorNasabah})
                  </span>
                </div>
                {selectedNasabah && (
                  <div className="py-2.5 flex justify-between gap-3">
                    <span className="text-slate-500">No. HP / Alamat</span>
                    <span className="font-medium text-slate-700 text-right">
                      {selectedNasabah.nomorHp} · {selectedNasabah.alamat}
                    </span>
                  </div>
                )}
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Jenis tujuan</span>
                  <span className="font-bold text-slate-900">{selectedItem.jenisLabel}</span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Bank / E-Wallet</span>
                  <span className="font-bold text-slate-900">{selectedItem.provider}</span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Nomor rekening / HP</span>
                  <span className="font-mono font-bold text-slate-900">
                    {selectedItem.nomorRekening}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Nama pemilik</span>
                  <span className="font-bold text-slate-900 text-right">
                    {selectedItem.namaPemilik}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Diajukan pada</span>
                  <span className="font-medium text-slate-700">{selectedItem.createdAtText}</span>
                </div>
                {selectedItem.dapatDigunakanMulai && (
                  <div className="py-2.5 flex justify-between gap-3">
                    <span className="text-slate-500">Dapat dipakai mulai</span>
                    <span className="font-semibold text-emerald-700">
                      {selectedItem.dapatDigunakanMulai}
                    </span>
                  </div>
                )}
              </div>

              {/* Tombol Aksi */}
              {selectedItem.status === 'menunggu' ? (
                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => openModal('terverifikasi')}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold transition-colors"
                  >
                    <Check className="w-4 h-4" />
                    Setujui & Verifikasi Rekening
                  </button>
                  <button
                    type="button"
                    onClick={() => openModal('ditolak')}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-white hover:bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold transition-colors"
                  >
                    <X className="w-4 h-4" />
                    Tolak Pengajuan
                  </button>
                </div>
              ) : (
                <div className="pt-1 space-y-2.5">
                  <button
                    type="button"
                    onClick={() => openModal('reset')}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Kembalikan ke Menunggu Verifikasi
                  </button>
                </div>
              )}

              <div className="flex items-start gap-1.5 text-[11px] text-slate-400">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Setelah disetujui, rekening dapat dipakai nasabah untuk pencairan sesuai masa tunggu keamanan sistem.
                </span>
              </div>

              {/* Riwayat Verifikasi */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="text-xs font-bold text-slate-800">Riwayat verifikasi</div>
                {loadingRiwayat ? (
                  <p className="text-[11px] text-slate-400">Memuat riwayat...</p>
                ) : riwayat.length === 0 ? (
                  <p className="text-[11px] text-slate-400">Belum ada catatan verifikasi.</p>
                ) : (
                  <div className="space-y-2">
                    {riwayat.map((log, idx) => (
                      <div
                        key={log.id_verifikasi || idx}
                        className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-800 capitalize">
                            {log.status || '-'}
                          </span>
                          <span className="text-slate-400">
                            {formatRiwayatDate(log.tanggal_verifikasi || log.created_at)}
                          </span>
                        </div>
                        {log.catatan && (
                          <p className="text-slate-600">{log.catatan}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal Konfirmasi */}
      {modalAction && selectedItem && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmAction}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="space-y-1.5">
              <h3 className="text-lg font-bold text-slate-900">
                {modalAction === 'terverifikasi'
                  ? 'Setujui verifikasi rekening?'
                  : modalAction === 'ditolak'
                    ? 'Tolak pengajuan rekening?'
                    : 'Kembalikan ke status menunggu?'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>{selectedItem.provider}</strong> ({selectedItem.nomorRekening}) atas nama{' '}
                <strong>{selectedItem.namaPemilik}</strong> milik nasabah{' '}
                <strong>{selectedItem.namaNasabah}</strong>.
              </p>
            </div>

            {feedback.text && feedback.type === 'error' && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {feedback.text}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {modalAction === 'ditolak'
                  ? 'Alasan penolakan (wajib)'
                  : 'Catatan verifikasi (opsional)'}
              </label>
              <textarea
                rows={3}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder={
                  modalAction === 'ditolak'
                    ? 'Contoh: Nama pemilik rekening tidak sesuai dengan KTP nasabah.'
                    : 'Contoh: Nama dan nomor rekening sudah cocok dengan data nasabah.'
                }
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#237A46]"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setModalAction(null);
                  setFeedback({ type: '', text: '' });
                }}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white disabled:opacity-60 ${
                  modalAction === 'ditolak'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#237A46] hover:bg-[#1B6137]'
                }`}
              >
                <Check className="w-4 h-4" />
                {submitting
                  ? 'Memproses...'
                  : modalAction === 'terverifikasi'
                    ? 'Ya, Verifikasi'
                    : modalAction === 'ditolak'
                      ? 'Ya, Tolak'
                      : 'Ya, Kembalikan'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}