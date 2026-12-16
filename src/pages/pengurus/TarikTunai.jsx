import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Search,
  Check,
  Wallet,
  Clock,
  AlertCircle,
  Info,
  Printer,
  Home,
  History,
} from 'lucide-react';
import { usePengurusData } from '../../context/PengurusDataContext';
import { formatRupiah } from '../../utils/formatters';

function formatNowIndo(isoString) {
  const date = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function TarikTunai() {
  const { data, loading, error, refreshData, prosesTarikTunai } = usePengurusData();

  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [receipt, setReceipt] = useState(null);

  const branchName = data?.branch?.nama || 'Cabang EcoSetor';
  const officerName = data?.officer?.nama || 'Pengurus';
  const nasabahList = data?.nasabahList || [];
  const tarikTunaiList = data?.tarikTunaiList || [];

  const nasabahMap = useMemo(() => {
    const map = new Map();
    nasabahList.forEach((n) => map.set(n.nasabahId, n));
    return map;
  }, [nasabahList]);

  const pendingRequests = useMemo(() => {
    return tarikTunaiList
      .filter((tx) => tx.status === 'diajukan')
      .map((tx) => {
        const nasabah = nasabahMap.get(tx.nasabahId);
        const nominal = tx.nominalAbs || Math.abs(tx.nominal || 0);
        const saldoBuku = nasabah?.saldoBuku ?? Number(tx.saldoSebelum || 0);
        const saldoTersedia = nasabah?.saldo ?? Math.max(0, saldoBuku - nominal);

        return {
          ...tx,
          nominalAbs: nominal,
          inisial: nasabah?.inisial || tx.nasabah.slice(0, 2).toUpperCase(),
          alamat: nasabah?.alamat || branchName,
          saldoBuku,
          saldoTersedia,
          saldoSesudahEstimasi: Math.max(0, saldoBuku - nominal),
        };
      });
  }, [tarikTunaiList, nasabahMap, branchName]);

  const filteredRequests = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return pendingRequests;
    return pendingRequests.filter(
      (req) =>
        req.nasabah.toLowerCase().includes(q) ||
        req.noNasabah.toLowerCase().includes(q) ||
        req.noTransaksi.toLowerCase().includes(q)
    );
  }, [pendingRequests, search]);

  const selectedRequest = useMemo(() => {
    if (filteredRequests.length === 0) return null;
    return (
      filteredRequests.find((r) => r.transaksiId === selectedId) ||
      filteredRequests[0]
    );
  }, [filteredRequests, selectedId]);

  const handleConfirmProses = async () => {
    if (!selectedRequest) return;
    setSubmitting(true);
    setActionError('');
    try {
      const res = await prosesTarikTunai(selectedRequest.transaksiId);
      const updated = res?.data || {};
      const nominalFinal = Number(updated.nominal ?? selectedRequest.nominalAbs);
      const saldoSebelumFinal = Number(
        updated.saldo_sebelum ?? selectedRequest.saldoBuku
      );
      const saldoSesudahFinal = Number(
        updated.saldo_sesudah ?? Math.max(0, saldoSebelumFinal - nominalFinal)
      );

      setReceipt({
        noTransaksi: updated.nomor_transaksi || selectedRequest.noTransaksi,
        nasabah: selectedRequest.nasabah,
        noNasabah: selectedRequest.noNasabah,
        nominal: nominalFinal,
        saldoSebelum: saldoSebelumFinal,
        saldoSesudah: saldoSesudahFinal,
        waktu: formatNowIndo(updated.updated_at),
      });
      setShowConfirmModal(false);
      setSelectedId(null);
    } catch (err) {
      setActionError(err.message || 'Gagal memproses penyerahan uang tunai.');
      setShowConfirmModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat antrean tarik tunai cabang...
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

  // LAYAR BUKTI PENARIKAN BERHASIL
  if (receipt) {
    return (
      <div className="max-w-xl mx-auto py-4 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <Check className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Tarik tunai berhasil dicatat</h1>
          <p className="text-xs text-slate-500">
            Bukti {receipt.noTransaksi} sudah masuk ke akun {receipt.nasabah}. Saldonya sekarang{' '}
            {formatRupiah(receipt.saldoSesudah)}.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="font-bold text-sm text-slate-900">EcoSetor</div>
              <div className="text-[11px] text-slate-400">{branchName}</div>
              <div className="text-lg font-extrabold text-slate-900 mt-2">Bukti Penarikan</div>
            </div>
            <div className="text-right space-y-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-emerald-500 text-emerald-700 text-[11px] font-semibold">
                <Check className="w-3 h-3" />
                Berhasil
              </span>
              <div className="text-xs font-bold text-slate-800">{receipt.noTransaksi}</div>
              <div className="text-[11px] text-slate-400">{receipt.waktu}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-dashed border-slate-200 text-xs">
            <div>
              <div className="text-[11px] text-slate-400">Nasabah</div>
              <div className="font-bold text-slate-900 mt-0.5">{receipt.nasabah}</div>
              <div className="text-[11px] text-slate-400">{receipt.noNasabah}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Diproses oleh</div>
              <div className="font-bold text-slate-900 mt-0.5">{officerName}</div>
              <div className="text-[11px] text-slate-400">Pengurus</div>
            </div>
          </div>

          <div className="divide-y divide-slate-100 text-xs border-t border-slate-100">
            <div className="py-3 flex justify-between">
              <span className="text-slate-500">Jenis transaksi</span>
              <span className="font-bold text-slate-900">Tarik tunai</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-slate-500">Dibayar</span>
              <span className="font-bold text-slate-900">Tunai di {branchName}</span>
            </div>
            <div className="py-3 flex justify-between items-center">
              <span className="text-slate-500">Nominal penarikan</span>
              <span className="text-base font-extrabold text-slate-900">
                −{formatRupiah(receipt.nominal)}
              </span>
            </div>
          </div>

          <div className="bg-[#FAF4DE] rounded-xl p-4">
            <div className="text-[11px] text-slate-500">Saldo sebelum → Saldo sesudah</div>
            <div className="text-base font-extrabold text-slate-900 mt-0.5">
              {formatRupiah(receipt.saldoSebelum)} → {formatRupiah(receipt.saldoSesudah)}
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Info className="w-3.5 h-3.5" />
            <span>Simpan nomor bukti ini untuk mencocokkan saldo di riwayat.</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/pengurus"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold"
          >
            <Home className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold"
          >
            <Printer className="w-4 h-4" />
            Cetak Bukti
          </button>
          <button
            type="button"
            onClick={() => setReceipt(null)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-emerald-800 hover:underline"
          >
            <Wallet className="w-4 h-4" />
            Proses Pengajuan Lain
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tarik tunai</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Konfirmasi penyerahan uang tunai dari pengajuan nasabah {branchName}. Saldo langsung dipotong setelah dikonfirmasi.
          </p>
        </div>
        <Link
          to="/pengurus"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700"
        >
          <X className="w-4 h-4" />
          Batal
        </Link>
      </div>

      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Antrean Pengajuan */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-sm text-slate-900">
                Pengajuan tarik tunai menunggu ({pendingRequests.length})
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Pilih pengajuan nasabah yang datang ke cabang untuk mengambil uang tunai.
              </p>
            </div>
            <button
              type="button"
              onClick={() => refreshData()}
              className="self-start sm:self-center px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-600"
            >
              Segarkan
            </button>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama nasabah, nomor nasabah, atau nomor pengajuan"
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          {filteredRequests.length === 0 ? (
            <div className="py-12 px-6 text-center border border-dashed border-slate-200 rounded-2xl space-y-2.5">
              <div className="w-11 h-11 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Wallet className="w-5 h-5" />
              </div>
              <div className="font-bold text-sm text-slate-800">
                {pendingRequests.length === 0
                  ? 'Belum ada pengajuan tarik tunai menunggu'
                  : 'Pengajuan tidak ditemukan'}
              </div>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                {pendingRequests.length === 0
                  ? 'Nasabah mengajukan tarik tunai terlebih dahulu dari aplikasi EcoSetor menggunakan PIN transaksi, lalu pengajuan otomatis muncul di sini.'
                  : 'Coba ubah kata kunci pencarian untuk menemukan pengajuan nasabah.'}
              </p>
              <div className="pt-2">
                <Link
                  to="/pengurus/riwayat"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
                >
                  <History className="w-3.5 h-3.5" />
                  Lihat riwayat penarikan selesai
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredRequests.map((req) => {
                const isSelected = selectedRequest?.transaksiId === req.transaksiId;
                return (
                  <button
                    key={req.transaksiId}
                    type="button"
                    onClick={() => {
                      setSelectedId(req.transaksiId);
                      setActionError('');
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isSelected
                        ? 'bg-emerald-50/60 border-emerald-500 ring-1 ring-emerald-500'
                        : 'bg-slate-50/60 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#E8D59E] text-amber-900 font-bold text-sm flex items-center justify-center shrink-0">
                        {req.inisial}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 truncate">
                            {req.nasabah}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-medium">
                            <Clock className="w-3 h-3" />
                            Menunggu penyerahan
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {req.noNasabah} · {req.noTransaksi} · Diajukan {req.dateText}
                        </div>
                      </div>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <div className="text-[11px] text-slate-400">Nominal diajukan</div>
                      <div className="text-base font-extrabold text-slate-900">
                        {formatRupiah(req.nominalAbs)}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {selectedRequest && (
            <div className="bg-[#FAF4DE] rounded-xl px-4 py-3 flex items-center gap-3 text-xs text-slate-700">
              <Wallet className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Pastikan identitas nasabah sesuai dan siapkan uang tunai{' '}
                <strong>{formatRupiah(selectedRequest.nominalAbs)}</strong> sebelum menekan tombol proses.
              </span>
            </div>
          )}
        </div>

        {/* Right Summary Card */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <h2 className="font-bold text-base text-slate-900">Ringkasan penarikan</h2>

          {selectedRequest ? (
            <>
              <div className="divide-y divide-slate-100 text-xs">
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">No. pengajuan</span>
                  <span className="font-bold text-slate-900">{selectedRequest.noTransaksi}</span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Nasabah</span>
                  <span className="font-bold text-slate-900 text-right">
                    {selectedRequest.nasabah}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Saldo buku nasabah</span>
                  <span className="font-bold text-slate-900">
                    {formatRupiah(selectedRequest.saldoBuku)}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-3">
                  <span className="text-slate-500">Nominal penarikan</span>
                  <span className="font-bold text-slate-900">
                    −{formatRupiah(selectedRequest.nominalAbs)}
                  </span>
                </div>
                <div className="py-3 flex justify-between items-center gap-3">
                  <span className="text-slate-600 font-medium">Saldo setelah diserahkan</span>
                  <span className="text-base font-extrabold text-slate-900">
                    {formatRupiah(selectedRequest.saldoSesudahEstimasi)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowConfirmModal(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold transition-colors"
              >
                <Wallet className="w-4 h-4" />
                Proses Penyerahan Tunai
              </button>

              <div className="flex items-start gap-1.5 text-[11px] text-slate-400">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Saldo nasabah resmi dipotong dan bukti penarikan diterbitkan setelah kamu menekan Ya, Proses.
                </span>
              </div>
            </>
          ) : (
            <div className="text-xs text-slate-500 py-4 leading-relaxed">
              Pilih salah satu pengajuan tarik tunai di sebelah kiri untuk melihat rincian dan memproses penyerahan uang tunai.
            </div>
          )}
        </div>
      </div>

      {/* MODAL KONFIRMASI PENARIKAN */}
      {showConfirmModal && selectedRequest && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="w-11 h-11 rounded-xl bg-[#FAF4DE] text-amber-800 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">
                Konfirmasi serahkan {formatRupiah(selectedRequest.nominalAbs)}?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Saldo <strong>{selectedRequest.nasabah}</strong> ({selectedRequest.noNasabah}) akan
                dipotong sebesar <strong>{formatRupiah(selectedRequest.nominalAbs)}</strong> untuk
                pengajuan <strong>{selectedRequest.noTransaksi}</strong>.
              </p>
              <p className="text-[11px] text-slate-400">
                Pastikan uang tunai telah diserahkan langsung kepada nasabah. Bukti penarikan otomatis tercatat di riwayat nasabah.
              </p>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmProses}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#237A46] hover:bg-[#1B6137] disabled:opacity-60 text-white rounded-xl text-xs font-semibold"
              >
                <Check className="w-4 h-4" />
                {submitting ? 'Memproses...' : 'Ya, Proses'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}