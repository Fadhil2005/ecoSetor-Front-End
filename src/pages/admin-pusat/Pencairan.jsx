import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Wallet,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  MapPin,
  Upload,
  FileCheck2,
  AlertCircle,
  CreditCard,
  Banknote,
  ShieldCheck,
  ExternalLink,
  RefreshCw,
  Info,
  Copy,
  Check,
  ArrowRight,
} from 'lucide-react';
import {
  fetchCabangAdmin,
  fetchPencairanAdmin,
  setujuiPencairanAdmin,
  uploadBuktiPencairanAdmin,
  berhasilPencairanAdmin,
  gagalPencairanAdmin,
  fetchTarikTunaiAdmin,
  verifikasiTarikTunaiAdminApi,
} from '../../services/adminPusatService';
import { formatRupiah } from '../../utils/formatters';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

function buildAssetUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${BACKEND_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
}

function isImagePath(path) {
  return /\.(png|jpe?g|webp|gif)$/i.test(String(path || ''));
}

function formatDateTimeIndo(iso) {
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

const STATUS_META = {
  diajukan: {
    label: 'Menunggu pengurus',
    cls: 'bg-slate-100 text-slate-600',
  },
  diteruskan: {
    label: 'Perlu disetujui',
    cls: 'bg-amber-50 text-amber-700 border border-amber-200/80',
  },
  menunggu_transfer: {
    label: 'Menunggu transfer',
    cls: 'bg-sky-50 text-sky-700 border border-sky-200/80',
  },
  berhasil: {
    label: 'Berhasil',
    cls: 'bg-emerald-50 text-emerald-700',
  },
  gagal: {
    label: 'Gagal',
    cls: 'bg-rose-50 text-rose-700',
  },
  ditolak: {
    label: 'Ditolak pengurus',
    cls: 'bg-rose-50 text-rose-600',
  },
};

export default function Pencairan() {
  const [activeTab, setActiveTab] = useState('pencairan'); // 'pencairan' | 'tarik_tunai'

  const [cabangList, setCabangList] = useState([]);
  const [pencairanList, setPencairanList] = useState([]);
  const [tarikTunaiList, setTarikTunaiList] = useState([]);
  const [verifiedLocalIds, setVerifiedLocalIds] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filter
  const [statusFilter, setStatusFilter] = useState('perlu_tindakan');
  const [tarikFilter, setTarikFilter] = useState('semua');
  const [cabangFilter, setCabangFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Panel kanan
  const [selectedId, setSelectedId] = useState(null);
  const [catatan, setCatatan] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [copiedRek, setCopiedRek] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const loadData = useCallback(async (keepSelectedId = null) => {
    setLoading(true);
    setError('');
    try {
      const [cabangRows, pencairanRows, tarikRows] = await Promise.all([
        fetchCabangAdmin().catch(() => []),
        fetchPencairanAdmin(),
        fetchTarikTunaiAdmin(),
      ]);

      setCabangList(cabangRows);
      setPencairanList(pencairanRows);
      setTarikTunaiList(tarikRows);

      if (keepSelectedId !== null) {
        setSelectedId(keepSelectedId);
      }
    } catch (err) {
      setError(err.message || 'Gagal memuat data pencairan saldo.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Reset pilihan & catatan ketika ganti mode tab
  useEffect(() => {
    setSelectedId(null);
    setCatatan('');
    setSelectedFile(null);
    setFeedback({ type: '', text: '' });
  }, [activeTab]);

  // Enrich tarik tunai dengan status verifikasi lokal/DB
  const enrichedTarikTunai = useMemo(() => {
    return tarikTunaiList.map((item) => ({
      ...item,
      isVerified: Boolean(
        item.terverifikasi_admin || verifiedLocalIds[item.id_transaksi]
      ),
    }));
  }, [tarikTunaiList, verifiedLocalIds]);

  // KPI Pencairan Rekening/E-Wallet
  const pencairanStats = useMemo(() => {
    let diteruskan = 0;
    let menungguTransfer = 0;
    let berhasilCount = 0;
    let gagalCount = 0;
    let nominalDiproses = 0;
    let nominalDiterimaDiproses = 0;
    let nominalBerhasil = 0;

    pencairanList.forEach((p) => {
      const nom = Number(p.nominal || 0);
      const net = Number(p.nominal_diterima || 0);

      if (p.status === 'diteruskan') {
        diteruskan += 1;
        nominalDiproses += nom;
        nominalDiterimaDiproses += net;
      } else if (p.status === 'menunggu_transfer') {
        menungguTransfer += 1;
        nominalDiproses += nom;
        nominalDiterimaDiproses += net;
      } else if (p.status === 'berhasil') {
        berhasilCount += 1;
        nominalBerhasil += nom;
      } else if (p.status === 'gagal' || p.status === 'ditolak') {
        gagalCount += 1;
      }
    });

    return {
      perluTindakan: diteruskan + menungguTransfer,
      diteruskan,
      menungguTransfer,
      berhasilCount,
      gagalCount,
      nominalDiproses,
      nominalDiterimaDiproses,
      nominalBerhasil,
    };
  }, [pencairanList]);

  // KPI Tarik Tunai
  const tarikStats = useMemo(() => {
    let belum = 0;
    let sudah = 0;
    let totalNominal = 0;

    enrichedTarikTunai.forEach((t) => {
      totalNominal += Number(t.nominal || 0);
      if (t.isVerified) sudah += 1;
      else belum += 1;
    });

    return { belum, sudah, totalNominal, totalCount: enrichedTarikTunai.length };
  }, [enrichedTarikTunai]);

  // Filter daftar pencairan
  const filteredPencairan = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pencairanList.filter((p) => {
      const matchStatus =
        statusFilter === 'semua'
          ? true
          : statusFilter === 'perlu_tindakan'
            ? p.status === 'diteruskan' || p.status === 'menunggu_transfer'
            : statusFilter === 'gagal_ditolak'
              ? p.status === 'gagal' || p.status === 'ditolak'
              : p.status === statusFilter;

      const matchCabang =
        cabangFilter === 'all' || String(p.cabang_id) === String(cabangFilter);

      const matchSearch =
        !q ||
        (p.nama_nasabah || '').toLowerCase().includes(q) ||
        (p.nomor_transaksi || '').toLowerCase().includes(q) ||
        (p.nomor_rekening || '').toLowerCase().includes(q) ||
        (p.nama_bank_ewallet || '').toLowerCase().includes(q);

      return matchStatus && matchCabang && matchSearch;
    });
  }, [pencairanList, statusFilter, cabangFilter, search]);

  // Filter daftar tarik tunai
  const filteredTarikTunai = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedTarikTunai.filter((t) => {
      const matchStatus =
        tarikFilter === 'semua'
          ? true
          : tarikFilter === 'belum'
            ? !t.isVerified
            : t.isVerified;

      const matchCabang =
        cabangFilter === 'all' || String(t.cabang_id) === String(cabangFilter);

      const matchSearch =
        !q ||
        (t.nama_nasabah || '').toLowerCase().includes(q) ||
        (t.nomor_transaksi || '').toLowerCase().includes(q) ||
        (t.nama_cabang || '').toLowerCase().includes(q);

      return matchStatus && matchCabang && matchSearch;
    });
  }, [enrichedTarikTunai, tarikFilter, cabangFilter, search]);

  // Item aktif di panel kanan
  const currentList =
    activeTab === 'pencairan' ? filteredPencairan : filteredTarikTunai;

  const selectedItem = useMemo(() => {
    if (selectedId) {
      const source =
        activeTab === 'pencairan' ? pencairanList : enrichedTarikTunai;
      const found = source.find(
        (x) => Number(x.id_transaksi) === Number(selectedId)
      );
      if (found) return found;
    }
    return currentList[0] || null;
  }, [activeTab, selectedId, pencairanList, enrichedTarikTunai, currentList]);

  const handleSelectRow = (item) => {
    setSelectedId(item.id_transaksi);
    setCatatan('');
    setSelectedFile(null);
    setFeedback({ type: '', text: '' });
    setCopiedRek(false);
  };

  const handleCopyRekening = async (nomor) => {
    if (!nomor) return;
    try {
      await navigator.clipboard.writeText(nomor);
      setCopiedRek(true);
      setTimeout(() => setCopiedRek(false), 1800);
    } catch {
      // Abaikan jika clipboard dibatasi browser
    }
  };

  // Aksi 1: Setujui pencairan (diteruskan -> menunggu_transfer)
  const handleSetujui = async () => {
    if (!selectedItem) return;
    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      await setujuiPencairanAdmin(selectedItem.id_transaksi, catatan);
      await loadData(selectedItem.id_transaksi);
      setCatatan('');
      setFeedback({
        type: 'success',
        text: 'Pengajuan disetujui. Silakan lakukan transfer, unggah bukti, lalu tandai berhasil.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Gagal menyetujui pencairan.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Aksi 2: Upload bukti transfer (saat menunggu_transfer)
  const handleUploadBukti = async (fileToUpload) => {
    const file = fileToUpload || selectedFile;
    if (!selectedItem || !file) return;

    setUploading(true);
    setFeedback({ type: '', text: '' });
    try {
      await uploadBuktiPencairanAdmin(selectedItem.id_transaksi, file);
      await loadData(selectedItem.id_transaksi);
      setSelectedFile(null);
      setFeedback({
        type: 'success',
        text: 'Bukti transfer berhasil diunggah. Anda sekarang dapat menandai pencairan berhasil.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Gagal mengunggah bukti transfer.',
      });
    } finally {
      setUploading(false);
    }
  };

  // Aksi 3: Tandai berhasil (menunggu_transfer -> berhasil)
  const handleBerhasil = async () => {
    if (!selectedItem) return;
    if (!selectedItem.file_bukti) {
      setFeedback({
        type: 'error',
        text: 'Unggah bukti transfer terlebih dahulu sebelum menandai berhasil.',
      });
      return;
    }

    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      await berhasilPencairanAdmin(selectedItem.id_transaksi, catatan);
      await loadData(selectedItem.id_transaksi);
      setCatatan('');
      setFeedback({
        type: 'success',
        text: 'Pencairan ditandai berhasil. Nasabah dapat melihat bukti transfer di riwayat.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Gagal menyelesaikan pencairan.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Aksi 4: Tandai gagal (menunggu_transfer -> gagal + kembalikan dana)
  const handleGagal = async () => {
    if (!selectedItem) return;
    const confirmed = window.confirm(
      `Tandai pencairan ${selectedItem.nomor_transaksi} sebagai GAGAL? Dana sebesar ${formatRupiah(
        selectedItem.nominal
      )} akan dikembalikan otomatis ke saldo nasabah.`
    );
    if (!confirmed) return;

    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      await gagalPencairanAdmin(
        selectedItem.id_transaksi,
        catatan || 'Transfer gagal diproses oleh admin pusat.'
      );
      await loadData(selectedItem.id_transaksi);
      setCatatan('');
      setFeedback({
        type: 'success',
        text: 'Pencairan ditandai gagal dan saldo nasabah telah dikembalikan.',
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Gagal memperbarui status pencairan.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Aksi 5: Verifikasi administratif tarik tunai
  const handleVerifikasiTarik = async () => {
    if (!selectedItem) return;
    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    try {
      await verifikasiTarikTunaiAdminApi(selectedItem.id_transaksi, catatan);
      setVerifiedLocalIds((prev) => ({
        ...prev,
        [selectedItem.id_transaksi]: true,
      }));
      await loadData(selectedItem.id_transaksi);
      setCatatan('');
      setFeedback({
        type: 'success',
        text: 'Verifikasi administratif tarik tunai berhasil dicatat.',
      });
    } catch (err) {
      if (String(err.message || '').toLowerCase().includes('sudah diverifikasi')) {
        setVerifiedLocalIds((prev) => ({
          ...prev,
          [selectedItem.id_transaksi]: true,
        }));
      }
      setFeedback({
        type: 'error',
        text: err.message || 'Gagal memverifikasi tarik tunai.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && pencairanList.length === 0 && tarikTunaiList.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat data pencairan saldo...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Pencairan saldo</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Proses pencairan ke rekening atau e-wallet nasabah dan verifikasi tarik tunai dari seluruh cabang.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="inline-flex bg-white border border-slate-200 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('pencairan')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'pencairan'
                  ? 'bg-[#237A46] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <CreditCard className="w-3.5 h-3.5" />
              Transfer ({pencairanStats.perluTindakan})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('tarik_tunai')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'tarik_tunai'
                  ? 'bg-[#237A46] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Banknote className="w-3.5 h-3.5" />
              Tarik Tunai ({tarikStats.belum})
            </button>
          </div>

          <button
            type="button"
            onClick={() => loadData(selectedItem?.id_transaksi || null)}
            title="Muat ulang"
            className="p-2.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-slate-600"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 3 KPI Cards */}
      {activeTab === 'pencairan' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
              <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
                <Clock className="w-4 h-4" />
              </span>
              Perlu diproses admin
            </div>
            <div className="text-3xl font-bold text-slate-900">
              {pencairanStats.perluTindakan}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {pencairanStats.diteruskan} perlu disetujui, {pencairanStats.menungguTransfer} menunggu transfer
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
              <span className="p-1.5 rounded-lg bg-sky-50 text-sky-700">
                <Wallet className="w-4 h-4" />
              </span>
              Total nominal sedang diproses
            </div>
            <div className="text-3xl font-bold text-slate-900">
              {formatRupiah(pencairanStats.nominalDiterimaDiproses)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Nominal bersih ditransfer (dari {formatRupiah(pencairanStats.nominalDiproses)} pengajuan)
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
              <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
              </span>
              Berhasil dicairkan
            </div>
            <div className="text-3xl font-bold text-slate-900">
              {formatRupiah(pencairanStats.nominalBerhasil)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {pencairanStats.berhasilCount} berhasil, {pencairanStats.gagalCount} gagal/ditolak
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
              <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
                <Clock className="w-4 h-4" />
              </span>
              Belum diverifikasi
            </div>
            <div className="text-3xl font-bold text-slate-900">{tarikStats.belum}</div>
            <div className="text-xs text-slate-400 mt-1">
              Penyerahan tunai cabang menunggu verifikasi administratif
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
              <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
                <ShieldCheck className="w-4 h-4" />
              </span>
              Sudah diverifikasi
            </div>
            <div className="text-3xl font-bold text-slate-900">{tarikStats.sudah}</div>
            <div className="text-xs text-slate-400 mt-1">
              Tercatat di riwayat audit admin pusat
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
            <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
              <span className="p-1.5 rounded-lg bg-slate-100 text-slate-700">
                <Banknote className="w-4 h-4" />
              </span>
              Total tarik tunai cabang
            </div>
            <div className="text-3xl font-bold text-slate-900">
              {formatRupiah(tarikStats.totalNominal)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Dari {tarikStats.totalCount} transaksi selesai diserahkan
            </div>
          </div>
        </div>
      )}

      {/* Info Banner */}
      <div className="bg-[#FFFBEB] border border-amber-200/80 rounded-2xl px-4 py-3.5 flex items-center gap-3 text-xs text-slate-700">
        <Info className="w-4 h-4 text-amber-600 shrink-0" />
        {activeTab === 'pencairan' ? (
          <span>
            <strong>Alur pencairan:</strong> Pengurus meneruskan pengajuan nasabah → Admin pusat menyetujui → Transfer ke rekening tujuan & unggah bukti → Tandai berhasil. Jika ditandai gagal, saldo nasabah dikembalikan otomatis.
          </span>
        ) : (
          <span>
            <strong>Verifikasi tarik tunai:</strong> Pengurus cabang telah menyerahkan uang tunai dan memotong saldo nasabah. Admin pusat melakukan pemeriksaan administratif sebagai catatan audit.
          </span>
        )}
      </div>

      {/* Split Layout: Left Table + Right Detail / Action Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex flex-col gap-3">
            {/* Status Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              {activeTab === 'pencairan' ? (
                <div className="inline-flex flex-wrap bg-slate-100/80 p-1 rounded-xl gap-0.5">
                  {[
                    { key: 'perlu_tindakan', label: `Perlu tindakan (${pencairanStats.perluTindakan})` },
                    { key: 'diteruskan', label: `Disetujui? (${pencairanStats.diteruskan})` },
                    { key: 'menunggu_transfer', label: `Transfer (${pencairanStats.menungguTransfer})` },
                    { key: 'berhasil', label: `Berhasil (${pencairanStats.berhasilCount})` },
                    { key: 'gagal_ditolak', label: `Gagal/Ditolak (${pencairanStats.gagalCount})` },
                    { key: 'semua', label: `Semua (${pencairanList.length})` },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setStatusFilter(tab.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        statusFilter === tab.key
                          ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="inline-flex bg-slate-100/80 p-1 rounded-xl gap-0.5">
                  {[
                    { key: 'semua', label: `Semua (${tarikStats.totalCount})` },
                    { key: 'belum', label: `Belum diverifikasi (${tarikStats.belum})` },
                    { key: 'sudah', label: `Terverifikasi (${tarikStats.sudah})` },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setTarikFilter(tab.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                        tarikFilter === tab.key
                          ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                          : 'text-slate-500 hover:text-slate-800'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Cabang + Search */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama nasabah, nomor transaksi, atau rekening..."
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <div className="relative sm:w-52">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={cabangFilter}
                  onChange={(e) => setCabangFilter(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700"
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
          </div>

          {currentList.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
              Tidak ada pengajuan yang sesuai dengan filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                    <th className="py-3">Nasabah & No. Transaksi</th>
                    <th className="py-3">
                      {activeTab === 'pencairan' ? 'Tujuan Transfer' : 'Cabang & Waktu'}
                    </th>
                    <th className="py-3 text-right">Nominal</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {currentList.map((item) => {
                    const isSelected =
                      selectedItem &&
                      Number(selectedItem.id_transaksi) === Number(item.id_transaksi);
                    const meta = STATUS_META[item.status] || {
                      label: item.status,
                      cls: 'bg-slate-100 text-slate-600',
                    };

                    return (
                      <tr
                        key={item.id_transaksi}
                        onClick={() => handleSelectRow(item)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-emerald-50/50' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <td className="py-3.5 pr-3">
                          <div className="font-semibold text-slate-900">
                            {item.nama_nasabah}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            <span className="font-mono text-slate-500">
                              {item.nomor_transaksi}
                            </span>
                            {' · '}
                            {item.nama_cabang}
                          </div>
                        </td>

                        <td className="py-3.5 pr-3">
                          {activeTab === 'pencairan' ? (
                            <div>
                              <div className="font-semibold text-slate-800">
                                {item.nama_bank_ewallet || '-'}
                              </div>
                              <div className="text-[11px] text-slate-400 font-mono">
                                {item.nomor_rekening || '-'}
                              </div>
                            </div>
                          ) : (
                            <div>
                              <div className="font-medium text-slate-800">
                                {item.nama_cabang}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {formatDateTimeIndo(item.updated_at || item.created_at)}
                              </div>
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 text-right whitespace-nowrap pr-3">
                          <div className="font-bold text-slate-900">
                            {formatRupiah(
                              activeTab === 'pencairan'
                                ? item.nominal_diterima
                                : item.nominal
                            )}
                          </div>
                          {activeTab === 'pencairan' && (
                            <div className="text-[10px] text-slate-400">
                              Ajuan {formatRupiah(item.nominal)}
                            </div>
                          )}
                        </td>

                        <td className="py-3.5 whitespace-nowrap">
                          {activeTab === 'pencairan' ? (
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium ${meta.cls}`}
                            >
                              {meta.label}
                            </span>
                          ) : item.isVerified ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700">
                              <ShieldCheck className="w-3 h-3" />
                              Terverifikasi
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-50 text-amber-700">
                              <Clock className="w-3 h-3" />
                              Perlu verifikasi
                            </span>
                          )}
                        </td>

                        <td className="py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSelectRow(item);
                            }}
                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                              isSelected
                                ? 'border-emerald-300 bg-white text-emerald-800'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {isSelected ? 'Dipilih' : 'Detail'}
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Detail & Action Panel */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4 lg:sticky lg:top-6">
          {!selectedItem ? (
            <div className="py-12 text-center text-xs text-slate-400">
              Pilih salah satu transaksi di sebelah kiri untuk melihat detail dan memprosesnya.
            </div>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                <div>
                  <div className="text-[11px] font-mono text-slate-400">
                    {selectedItem.nomor_transaksi}
                  </div>
                  <h2 className="font-bold text-base text-slate-900 mt-0.5">
                    {selectedItem.nama_nasabah}
                  </h2>
                  <div className="text-xs text-slate-500">
                    {selectedItem.nomor_nasabah} · {selectedItem.nama_cabang}
                  </div>
                </div>
                {activeTab === 'pencairan' ? (
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0 ${
                      (STATUS_META[selectedItem.status] || {}).cls ||
                      'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {(STATUS_META[selectedItem.status] || {}).label ||
                      selectedItem.status}
                  </span>
                ) : selectedItem.isVerified ? (
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 shrink-0">
                    Terverifikasi
                  </span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 shrink-0">
                    Perlu verifikasi
                  </span>
                )}
              </div>

              {feedback.text && (
                <div
                  className={`p-3 rounded-xl text-xs font-medium flex items-start gap-2 ${
                    feedback.type === 'error'
                      ? 'bg-red-50 border border-red-200 text-red-700'
                      : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                  }`}
                >
                  {feedback.type === 'error' ? (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              {/* Rincian Rekening Tujuan (khusus pencairan) */}
              {activeTab === 'pencairan' && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2 text-xs">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                    Tujuan Transfer ({selectedItem.jenis_rekening === 'e_wallet' ? 'E-Wallet' : 'Bank'})
                  </div>
                  <div className="font-bold text-slate-900">
                    {selectedItem.nama_bank_ewallet || '-'}
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-sm font-bold text-slate-800">
                      {selectedItem.nomor_rekening || '-'}
                    </span>
                    {selectedItem.nomor_rekening && (
                      <button
                        type="button"
                        onClick={() => handleCopyRekening(selectedItem.nomor_rekening)}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-600 hover:text-emerald-700"
                      >
                        {copiedRek ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            Disalin
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            Salin
                          </>
                        )}
                      </button>
                    )}
                  </div>
                  <div className="text-slate-600">
                    a.n. <strong className="text-slate-800">{selectedItem.nama_pemilik || '-'}</strong>
                  </div>
                </div>
              )}

              {/* Rincian Nominal */}
              <div className="divide-y divide-slate-100 text-xs border border-slate-100 rounded-xl px-3.5">
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Tanggal pengajuan</span>
                  <span className="font-medium text-slate-800">
                    {formatDateTimeIndo(selectedItem.created_at)}
                  </span>
                </div>
                <div className="py-2.5 flex items-center justify-between">
                  <span className="text-slate-500">Nominal pengajuan</span>
                  <span className="font-semibold text-slate-800">
                    {formatRupiah(selectedItem.nominal)}
                  </span>
                </div>
                {activeTab === 'pencairan' && (
                  <div className="py-2.5 flex items-center justify-between">
                    <span className="text-slate-500">Biaya admin</span>
                    <span className="font-medium text-slate-700">
                      - {formatRupiah(selectedItem.biaya_admin || 0)}
                    </span>
                  </div>
                )}
                <div className="py-2.5 flex items-center justify-between">
                  <span className="font-semibold text-slate-700">
                    {activeTab === 'pencairan'
                      ? 'Nominal wajib ditransfer'
                      : 'Nominal diserahkan tunai'}
                  </span>
                  <span className="text-base font-extrabold text-emerald-700">
                    {formatRupiah(
                      activeTab === 'pencairan'
                        ? selectedItem.nominal_diterima
                        : selectedItem.nominal
                    )}
                  </span>
                </div>
              </div>

              {selectedItem.catatan && (
                <div className="p-3 rounded-xl bg-slate-50 text-xs text-slate-600">
                  <span className="font-semibold text-slate-700">Catatan terakhir: </span>
                  {selectedItem.catatan}
                </div>
              )}

              {/* Preview Bukti Transfer jika sudah ada */}
              {activeTab === 'pencairan' && selectedItem.file_bukti && (
                <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                      <FileCheck2 className="w-4 h-4" />
                      Bukti transfer terunggah
                    </span>
                    <a
                      href={buildAssetUrl(selectedItem.file_bukti)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                    >
                      Buka file
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                  {isImagePath(selectedItem.file_bukti) && (
                    <img
                      src={buildAssetUrl(selectedItem.file_bukti)}
                      alt="Bukti transfer"
                      className="w-full max-h-44 object-contain rounded-lg bg-white border border-emerald-100"
                    />
                  )}
                </div>
              )}

              {/* Panel Aksi Pencairan */}
              {activeTab === 'pencairan' && (
                <>
                  {selectedItem.status === 'diajukan' && (
                    <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                      Pengajuan ini masih berada di antrean <strong>Pengurus Cabang</strong>. Admin pusat dapat menyetujui setelah pengurus meneruskannya.
                    </div>
                  )}

                  {selectedItem.status === 'diteruskan' && (
                    <div className="space-y-3 pt-1">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Catatan persetujuan (opsional)
                        </label>
                        <textarea
                          rows={2}
                          value={catatan}
                          onChange={(e) => setCatatan(e.target.value)}
                          placeholder="Contoh: Disetujui, masuk jadwal transfer hari ini."
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                        />
                      </div>

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleSetujui}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] disabled:opacity-60 text-white rounded-xl text-xs font-semibold transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {submitting
                          ? 'Memproses...'
                          : 'Setujui & Lanjut ke Transfer'}
                      </button>
                    </div>
                  )}

                  {selectedItem.status === 'menunggu_transfer' && (
                    <div className="space-y-3.5 pt-1">
                      {/* Langkah 1: Upload Bukti */}
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold text-slate-700">
                          1. Unggah bukti transfer (JPG/PNG/PDF)
                        </label>
                        <label className="flex flex-col items-center justify-center gap-1.5 p-4 border-2 border-dashed border-slate-200 hover:border-emerald-400 rounded-xl cursor-pointer bg-slate-50/50 transition-colors text-center">
                          <Upload className="w-5 h-5 text-emerald-700" />
                          <span className="text-xs font-semibold text-slate-700">
                            {uploading
                              ? 'Mengunggah bukti...'
                              : selectedItem.file_bukti
                                ? 'Ganti file bukti transfer'
                                : 'Pilih file bukti transfer'}
                          </span>
                          <span className="text-[11px] text-slate-400">
                            Wajib diunggah sebelum menandai berhasil
                          </span>
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            disabled={uploading}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setSelectedFile(file);
                                handleUploadBukti(file);
                              }
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {/* Langkah 2: Catatan & Finalisasi */}
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          2. Catatan transfer / alasan gagal (opsional)
                        </label>
                        <textarea
                          rows={2}
                          value={catatan}
                          onChange={(e) => setCatatan(e.target.value)}
                          placeholder="Contoh: Transfer selesai via BRI / Nomor rekening tidak aktif"
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                        />
                      </div>

                      <div className="space-y-2">
                        <button
                          type="button"
                          disabled={submitting || uploading || !selectedItem.file_bukti}
                          onClick={handleBerhasil}
                          className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-colors"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          {submitting ? 'Menyimpan...' : 'Tandai Pencairan Berhasil'}
                        </button>

                        <button
                          type="button"
                          disabled={submitting || uploading}
                          onClick={handleGagal}
                          className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-white border border-rose-200 hover:bg-rose-50 disabled:opacity-50 text-rose-700 rounded-xl text-xs font-semibold transition-colors"
                        >
                          <XCircle className="w-4 h-4" />
                          Tandai Gagal & Kembalikan Saldo
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* Panel Aksi Verifikasi Tarik Tunai */}
              {activeTab === 'tarik_tunai' && (
                <>
                  {selectedItem.isVerified ? (
                    <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>
                        Transaksi tarik tunai ini sudah diverifikasi secara administratif oleh admin pusat.
                      </span>
                    </div>
                  ) : (
                    <div className="space-y-3 pt-1">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 mb-1">
                          Catatan verifikasi (opsional)
                        </label>
                        <textarea
                          rows={2}
                          value={catatan}
                          onChange={(e) => setCatatan(e.target.value)}
                          placeholder="Contoh: Sesuai dengan rekap kas cabang."
                          className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs"
                        />
                      </div>

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={handleVerifikasiTarik}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] disabled:opacity-60 text-white rounded-xl text-xs font-semibold transition-colors"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        {submitting ? 'Memverifikasi...' : 'Verifikasi Tarik Tunai'}
                      </button>
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}