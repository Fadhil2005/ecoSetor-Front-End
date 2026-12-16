import React, { useMemo, useState } from 'react';
import {
  Search,
  Landmark,
  Smartphone,
  Clock,
  CheckCircle2,
  XCircle,
  Send,
  AlertCircle,
  Check,
  X,
  RefreshCw,
  Info,
  CreditCard,
  ExternalLink,
} from 'lucide-react';
import { usePengurusData } from '../../context/PengurusDataContext';
import { formatRupiah } from '../../utils/formatters';

const STATUS_TABS = [
  { key: 'diajukan', label: 'Perlu dicek' },
  { key: 'diteruskan', label: 'Diteruskan' },
  { key: 'menunggu_transfer', label: 'Menunggu transfer' },
  { key: 'berhasil', label: 'Berhasil' },
  { key: 'ditolak_gagal', label: 'Ditolak / Gagal' },
  { key: 'semua', label: 'Semua' },
];

const API_ORIGIN = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
).replace(/\/api\/?$/, '');

function resolveBuktiUrl(filePath) {
  if (!filePath) return null;
  if (/^https?:\/\//i.test(filePath)) return filePath;
  return `${API_ORIGIN}${filePath.startsWith('/') ? '' : '/'}${filePath}`;
}

function PencairanStatusBadge({ status }) {
  const s = String(status || '').toLowerCase();
  if (s === 'diajukan') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
        <Clock className="w-3 h-3" />
        Perlu dicek pengurus
      </span>
    );
  }
  if (s === 'diteruskan') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-[11px] font-semibold">
        <Send className="w-3 h-3" />
        Diteruskan ke pusat
      </span>
    );
  }
  if (s === 'menunggu_transfer') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-semibold">
        <Clock className="w-3 h-3" />
        Menunggu transfer
      </span>
    );
  }
  if (s === 'berhasil') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
        <CheckCircle2 className="w-3 h-3" />
        Berhasil
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200 text-[11px] font-semibold">
      <XCircle className="w-3 h-3" />
      {s === 'gagal' ? 'Gagal transfer' : 'Ditolak'}
    </span>
  );
}

export default function CekPencairan() {
  const {
    data,
    loading,
    error,
    refreshData,
    teruskanPencairan,
    tolakPencairan,
  } = usePengurusData();

  const [statusFilter, setStatusFilter] = useState('diajukan');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const [modalAction, setModalAction] = useState(null); // 'teruskan' | 'tolak' | null
  const [catatan, setCatatan] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const branchName = data?.branch?.nama || 'Cabang EcoSetor';
  const pencairanList = data?.pencairanList || [];

  const counts = useMemo(() => {
    return {
      diajukan: pencairanList.filter((p) => p.status === 'diajukan').length,
      diteruskan: pencairanList.filter((p) => p.status === 'diteruskan').length,
      menunggu_transfer: pencairanList.filter(
        (p) => p.status === 'menunggu_transfer'
      ).length,
      berhasil: pencairanList.filter((p) => p.status === 'berhasil').length,
      ditolak_gagal: pencairanList.filter(
        (p) => p.status === 'ditolak' || p.status === 'gagal'
      ).length,
      semua: pencairanList.length,
    };
  }, [pencairanList]);

  const filteredList = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pencairanList.filter((item) => {
      if (statusFilter === 'ditolak_gagal') {
        if (item.status !== 'ditolak' && item.status !== 'gagal') return false;
      } else if (statusFilter !== 'semua' && item.status !== statusFilter) {
        return false;
      }

      if (!q) return true;
      return (
        item.nasabah.toLowerCase().includes(q) ||
        item.noNasabah.toLowerCase().includes(q) ||
        item.noTransaksi.toLowerCase().includes(q) ||
        item.provider.toLowerCase().includes(q) ||
        item.nomorRekening.toLowerCase().includes(q)
      );
    });
  }, [pencairanList, statusFilter, search]);

  const selectedItem = useMemo(() => {
    if (filteredList.length === 0) return null;
    return (
      filteredList.find((p) => p.transaksiId === selectedId) || filteredList[0]
    );
  }, [filteredList, selectedId]);

  const openModal = (action) => {
    setModalAction(action);
    setCatatan('');
    setFeedback({ type: '', text: '' });
  };

  const handleConfirmAction = async (e) => {
    e.preventDefault();
    if (!selectedItem || !modalAction) return;

    if (modalAction === 'tolak' && !catatan.trim()) {
      setFeedback({
        type: 'error',
        text: 'Catatan penolakan wajib diisi.',
      });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      const res =
        modalAction === 'teruskan'
          ? await teruskanPencairan(selectedItem.transaksiId, catatan)
          : await tolakPencairan(selectedItem.transaksiId, catatan);

      setFeedback({
        type: 'success',
        text:
          res?.message ||
          (modalAction === 'teruskan'
            ? 'Pengajuan pencairan berhasil diteruskan ke Admin Pusat.'
            : 'Pengajuan pencairan ditolak dan saldo nasabah telah dikembalikan.'),
      });
      setModalAction(null);
      setCatatan('');
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Gagal memperbarui status pengajuan pencairan.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat pengajuan pencairan cabang...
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

  const buktiUrl = resolveBuktiUrl(selectedItem?.fileBukti);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cek pencairan saldo</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Periksa pengajuan pencairan ke rekening atau e-wallet nasabah {branchName}, lalu teruskan ke Admin Pusat untuk proses transfer.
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
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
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

        <div className="relative w-full xl:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nasabah, no. transaksi, tujuan..."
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
              Daftar pengajuan pencairan ({filteredList.length})
            </h2>
            <span className="text-[11px] text-slate-400">
              Klik pengajuan untuk cek rincian
            </span>
          </div>

          {filteredList.length === 0 ? (
            <div className="py-12 px-6 text-center border border-dashed border-slate-200 rounded-2xl space-y-2">
              <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <CreditCard className="w-5 h-5" />
              </div>
              <div className="font-bold text-sm text-slate-800">
                Tidak ada pengajuan pencairan pada filter ini
              </div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Saat nasabah mengajukan pencairan ke rekening bank atau e-wallet, pengajuan akan masuk ke sini untuk diperiksa terlebih dahulu.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredList.map((item) => {
                const isSelected = selectedItem?.transaksiId === item.transaksiId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(item.transaksiId);
                      setFeedback({ type: '', text: '' });
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-emerald-50/60 border-emerald-500 ring-1 ring-emerald-500'
                        : 'bg-slate-50/60 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#E8D59E] text-amber-900 font-bold text-sm flex items-center justify-center shrink-0">
                        {item.inisial}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 truncate">
                            {item.nasabah}
                          </span>
                          <PencairanStatusBadge status={item.status} />
                        </div>
                        <div className="text-xs text-slate-600 mt-0.5 flex items-center gap-1.5">
                          {item.jenisRekening === 'bank' ? (
                            <Landmark className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          ) : (
                            <Smartphone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          )}
                          <span className="truncate">
                            {item.provider} · {item.nomorRekening}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {item.noTransaksi} · {item.dateText}
                        </div>
                      </div>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <div className="text-[11px] text-slate-400">Nominal cair</div>
                      <div className="text-base font-extrabold text-slate-900">
                        {formatRupiah(item.nominal)}
                      </div>
                      <div className="text-[11px] text-emerald-700 font-medium">
                        Diterima {formatRupiah(item.nominalDiterima)}
                      </div>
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
            <h2 className="font-bold text-base text-slate-900">Rincian pencairan</h2>
            {selectedItem && <PencairanStatusBadge status={selectedItem.status} />}
          </div>

          {!selectedItem ? (
            <div className="text-xs text-slate-500 py-6 leading-relaxed">
              Pilih salah satu pengajuan pencairan di sebelah kiri untuk melihat detail rekening tujuan dan meneruskannya ke Admin Pusat.
            </div>
          ) : (
            <>
              <div className="divide-y divide-slate-100 text-xs">
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">No. transaksi</span>
                  <span className="font-bold text-slate-900">{selectedItem.noTransaksi}</span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Waktu pengajuan</span>
                  <span className="font-medium text-slate-700">{selectedItem.dateText}</span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Nasabah</span>
                  <span className="font-bold text-slate-900 text-right">
                    {selectedItem.nasabah} ({selectedItem.noNasabah})
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Tujuan ({selectedItem.jenisLabel})</span>
                  <span className="font-bold text-slate-900 text-right">
                    {selectedItem.provider} · {selectedItem.nomorRekening}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Atas nama</span>
                  <span className="font-semibold text-slate-800 text-right">
                    {selectedItem.namaPemilik}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Nominal diajukan</span>
                  <span className="font-bold text-slate-900">
                    {formatRupiah(selectedItem.nominal)}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Biaya admin</span>
                  <span className="font-medium text-slate-700">
                    −{formatRupiah(selectedItem.biayaAdmin)}
                  </span>
                </div>
                <div className="py-3 flex justify-between items-center gap-3">
                  <span className="font-semibold text-slate-700">Diterima nasabah</span>
                  <span className="text-base font-extrabold text-emerald-700">
                    {formatRupiah(selectedItem.nominalDiterima)}
                  </span>
                </div>
              </div>

              <div className="bg-[#FAF4DE] rounded-xl px-3.5 py-2.5 text-xs text-slate-700">
                <div className="text-[11px] text-slate-500">Saldo sebelum → Saldo sesudah</div>
                <div className="font-bold text-slate-900 mt-0.5">
                  {formatRupiah(selectedItem.saldoSebelum)} → {formatRupiah(selectedItem.saldoSesudah)}
                </div>
              </div>

              {selectedItem.catatan && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <div className="text-[11px] text-slate-400 mb-0.5">Catatan terakhir</div>
                  <div className="text-slate-700">{selectedItem.catatan}</div>
                </div>
              )}

              {buktiUrl && (
                <a
                  href={buktiUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50 text-xs font-semibold text-emerald-800 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Lihat Bukti Transfer dari Pusat
                </a>
              )}

              {/* Tombol Aksi (hanya jika status masih diajukan) */}
              {selectedItem.status === 'diajukan' ? (
                <div className="space-y-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => openModal('teruskan')}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    Teruskan ke Admin Pusat
                  </button>
                  <button
                    type="button"
                    onClick={() => openModal('tolak')}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-white hover:bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold transition-colors"
                  >
                    <X className="w-4 h-4" />
                    Tolak & Kembalikan Saldo
                  </button>
                </div>
              ) : (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                  <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span>
                    {selectedItem.status === 'diteruskan'
                      ? 'Pengajuan sudah diteruskan dan sedang menunggu persetujuan Admin Pusat.'
                      : selectedItem.status === 'menunggu_transfer'
                        ? 'Pengajuan sudah disetujui Admin Pusat dan sedang dalam antrean transfer.'
                        : selectedItem.status === 'berhasil'
                          ? 'Transfer pencairan telah selesai dilakukan oleh Admin Pusat.'
                          : 'Pengajuan tidak diproses dan dana sudah dikembalikan ke saldo nasabah.'}
                  </span>
                </div>
              )}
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
                {modalAction === 'teruskan'
                  ? 'Teruskan pencairan ke Admin Pusat?'
                  : 'Tolak pengajuan pencairan?'}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {modalAction === 'teruskan' ? (
                  <>
                    Pengajuan <strong>{selectedItem.noTransaksi}</strong> milik{' '}
                    <strong>{selectedItem.nasabah}</strong> sebesar{' '}
                    <strong>{formatRupiah(selectedItem.nominal)}</strong> (diterima{' '}
                    <strong>{formatRupiah(selectedItem.nominalDiterima)}</strong>) ke{' '}
                    <strong>
                      {selectedItem.provider} {selectedItem.nomorRekening}
                    </strong>{' '}
                    akan masuk ke antrean Admin Pusat untuk ditransfer.
                  </>
                ) : (
                  <>
                    Pengajuan <strong>{selectedItem.noTransaksi}</strong> akan ditolak dan saldo sebesar{' '}
                    <strong>{formatRupiah(selectedItem.nominal)}</strong> akan otomatis dikembalikan ke akun{' '}
                    <strong>{selectedItem.nasabah}</strong>.
                  </>
                )}
              </p>
            </div>

            {feedback.text && feedback.type === 'error' && (
              <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {feedback.text}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                {modalAction === 'tolak'
                  ? 'Alasan penolakan (wajib diisi)'
                  : 'Catatan untuk Admin Pusat (opsional)'}
              </label>
              <textarea
                rows={3}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder={
                  modalAction === 'tolak'
                    ? 'Contoh: Nasabah meminta pembatalan pengajuan pencairan.'
                    : 'Contoh: Data nasabah dan rekening tujuan sudah dicek cabang.'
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
                  modalAction === 'tolak'
                    ? 'bg-red-600 hover:bg-red-700'
                    : 'bg-[#237A46] hover:bg-[#1B6137]'
                }`}
              >
                <Check className="w-4 h-4" />
                {submitting
                  ? 'Memproses...'
                  : modalAction === 'teruskan'
                    ? 'Ya, Teruskan'
                    : 'Ya, Tolak'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}