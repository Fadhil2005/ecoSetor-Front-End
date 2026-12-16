import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  X,
  Check,
  Ticket,
  Zap,
  MapPin,
  Calendar,
  Info,
  FileText,
  Sparkles,
  AlertCircle,
} from 'lucide-react';
import {
  fetchCabangAdmin,
  fetchKategoriSampahAdmin,
  fetchVoucherByIdAdmin,
  createVoucherAdmin,
  updateVoucherAdmin,
  deactivateVoucherAdmin,
} from '../../services/adminPusatService';
import { formatRupiah } from '../../utils/formatters';

function toDateInput(val) {
  if (!val) return '';
  const str = String(val);
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
}

function formatPreviewDate(ymd) {
  if (!ymd) return '-';
  const d = new Date(`${ymd}T00:00:00`);
  if (Number.isNaN(d.getTime())) return ymd;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

function generateVoucherCode(nama) {
  const base = String(nama || 'PROMO')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '')
    .slice(0, 8);
  const suffix = String(Math.floor(100 + Math.random() * 900));
  return `${base || 'ECO'}${suffix}`;
}

export default function BuatVoucher() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const editId = searchParams.get('edit');
  const isEditMode = Boolean(editId);

  const [cabangList, setCabangList] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);

  const [kodeVoucher, setKodeVoucher] = useState('');
  const [namaVoucher, setNamaVoucher] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [jenisBonus, setJenisBonus] = useState('persentase'); // 'persentase' | 'nominal_tetap'
  const [nilaiBonus, setNilaiBonus] = useState('10');
  const [maksBonus, setMaksBonus] = useState('10000');
  const [kategoriId, setKategoriId] = useState(''); // '' = semua kategori
  const [minBerat, setMinBerat] = useState('3');
  const [batasPakai, setBatasPakai] = useState('1'); // '' = tidak dibatasi
  const [caraDapat, setCaraDapat] = useState('klaim'); // 'klaim' | 'otomatis'
  const [cabangId, setCabangId] = useState(''); // '' = semua cabang
  const [kuotaTotal, setKuotaTotal] = useState('100');
  const [mulai, setMulai] = useState(new Date().toISOString().slice(0, 10));
  const [sampai, setSampai] = useState('');
  const [anggaran, setAnggaran] = useState('200000');
  const [statusAktif, setStatusAktif] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadInit() {
      setLoadingInit(true);
      setError('');
      try {
        const [cabangRows, kategoriRows, existing] = await Promise.all([
          fetchCabangAdmin(),
          fetchKategoriSampahAdmin(),
          editId ? fetchVoucherByIdAdmin(editId) : Promise.resolve(null),
        ]);
        if (!active) return;

        setCabangList(cabangRows);
        setKategoriList(kategoriRows);

        if (existing) {
          setKodeVoucher(existing.kode_voucher || '');
          setNamaVoucher(existing.nama_voucher || '');
          setDeskripsi(existing.deskripsi || '');
          setJenisBonus(existing.jenis_bonus || 'persentase');
          setNilaiBonus(
            existing.nilai_bonus !== null && existing.nilai_bonus !== undefined
              ? String(Number(existing.nilai_bonus))
              : ''
          );
          setMaksBonus(
            existing.maksimal_bonus !== null && existing.maksimal_bonus !== undefined
              ? String(Number(existing.maksimal_bonus))
              : ''
          );
          setKategoriId(existing.kategori_id ? String(existing.kategori_id) : '');
          setMinBerat(
            existing.minimal_berat !== null && existing.minimal_berat !== undefined
              ? String(Number(existing.minimal_berat))
              : ''
          );
          setBatasPakai(
            existing.batas_pemakaian_per_nasabah
              ? String(existing.batas_pemakaian_per_nasabah)
              : ''
          );
          setCaraDapat(existing.cara_dapat || 'klaim');
          setCabangId(existing.cabang_id ? String(existing.cabang_id) : '');
          setKuotaTotal(
            existing.kuota_total !== null && existing.kuota_total !== undefined
              ? String(existing.kuota_total)
              : ''
          );
          setMulai(toDateInput(existing.tanggal_mulai));
          setSampai(toDateInput(existing.tanggal_selesai));
          setAnggaran(
            existing.anggaran_bonus !== null && existing.anggaran_bonus !== undefined
              ? String(Number(existing.anggaran_bonus))
              : ''
          );
          setStatusAktif(existing.status_aktif !== false);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Gagal memuat data formulir voucher.');
        }
      } finally {
        if (active) setLoadingInit(false);
      }
    }
    loadInit();
    return () => {
      active = false;
    };
  }, [editId]);

  const selectedKategoriNama =
    kategoriList.find((k) => String(k.id_kategori) === String(kategoriId))
      ?.nama_kategori || 'semua kategori';

  const parsedNilai = Number(nilaiBonus || 0);
  const parsedMaks = Number(maksBonus || 0);
  const parsedKuota = Number(kuotaTotal || 0);
  const parsedAnggaran = Number(anggaran || 0);

  const bonusTerbesar =
    jenisBonus === 'persentase' ? parsedMaks : parsedNilai;
  const tanpaAnggaran = bonusTerbesar * parsedKuota;

  const buildPayload = (aktifFlag) => {
    const cleanMinBerat = String(minBerat).replace(',', '.').trim();
    return {
      kode_voucher: kodeVoucher.trim().toUpperCase(),
      nama_voucher: namaVoucher.trim(),
      deskripsi: deskripsi.trim() || null,
      jenis_bonus: jenisBonus,
      nilai_bonus: Number(nilaiBonus),
      maksimal_bonus:
        jenisBonus === 'persentase' && maksBonus !== '' ? Number(maksBonus) : null,
      kategori_id: kategoriId ? Number(kategoriId) : null,
      minimal_berat: cleanMinBerat !== '' ? Number(cleanMinBerat) : null,
      cara_dapat: caraDapat,
      batas_pemakaian_per_nasabah: batasPakai ? Number(batasPakai) : null,
      kuota_total: kuotaTotal !== '' ? Number(kuotaTotal) : null,
      anggaran_bonus: anggaran !== '' ? Number(anggaran) : null,
      cabang_id: cabangId ? Number(cabangId) : null,
      tanggal_mulai: mulai || null,
      tanggal_selesai: sampai || null,
      ...(isEditMode ? { status_aktif: aktifFlag } : {}),
    };
  };

  const handleSave = async (asDraft = false) => {
    setError('');
    if (!kodeVoucher.trim() || !namaVoucher.trim()) {
      setError('Kode voucher dan nama voucher wajib diisi.');
      return;
    }
    if (!Number.isFinite(Number(nilaiBonus)) || Number(nilaiBonus) <= 0) {
      setError('Besar bonus harus lebih besar dari 0.');
      return;
    }
    if (jenisBonus === 'persentase' && Number(nilaiBonus) > 100) {
      setError('Bonus persentase tidak boleh lebih dari 100%.');
      return;
    }
    if (mulai && sampai && sampai < mulai) {
      setError('Tanggal selesai tidak boleh lebih awal dari tanggal mulai.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = buildPayload(!asDraft && statusAktif);
      if (isEditMode) {
        await updateVoucherAdmin(editId, {
          ...payload,
          status_aktif: asDraft ? false : statusAktif,
        });
      } else {
        const created = await createVoucherAdmin(payload);
        if (asDraft && created?.data?.id_voucher) {
          await deactivateVoucherAdmin(created.data.id_voucher);
        }
      }
      navigate('/admin-pusat/voucher');
    } catch (err) {
      setError(err.message || 'Gagal menyimpan voucher.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSave(false);
  };

  if (loadingInit) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat formulir voucher...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEditMode ? 'Ubah voucher' : 'Buat voucher'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Atur kode, bentuk bonus, syarat, dan anggaran. Voucher tampil ke nasabah sesuai jadwal.
          </p>
        </div>

        <Link
          to="/admin-pusat/voucher"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 self-start"
        >
          <X className="w-4 h-4" />
          Batal
        </Link>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Grid */}
      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      >
        {/* Left Form Card */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          {/* Informasi voucher */}
          <div className="space-y-3">
            <h2 className="font-bold text-sm text-slate-900">Informasi voucher</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Nama voucher *
                </label>
                <input
                  type="text"
                  required
                  value={namaVoucher}
                  onChange={(e) => setNamaVoucher(e.target.value)}
                  placeholder="Contoh: Bonus Plastik Desember"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Kode voucher *
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    required
                    value={kodeVoucher}
                    onChange={(e) => setKodeVoucher(e.target.value.toUpperCase())}
                    placeholder="PLASTIK10"
                    className="flex-1 px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-mono font-bold uppercase text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => setKodeVoucher(generateVoucherCode(namaVoucher))}
                    title="Buat kode otomatis"
                    className="px-3 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Deskripsi singkat (opsional)
              </label>
              <textarea
                rows={2}
                value={deskripsi}
                onChange={(e) => setDeskripsi(e.target.value)}
                placeholder="Keterangan promo yang tampil di detail voucher nasabah"
                className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs text-slate-700"
              />
            </div>
          </div>

          {/* Bentuk bonus */}
          <div className="space-y-3">
            <h2 className="font-bold text-sm text-slate-900">Bentuk bonus</h2>
            <div className="inline-flex bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setJenisBonus('persentase')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  jenisBonus === 'persentase'
                    ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                    : 'text-slate-500'
                }`}
              >
                Persen dari nilai sampah
              </button>
              <button
                type="button"
                onClick={() => setJenisBonus('nominal_tetap')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  jenisBonus === 'nominal_tetap'
                    ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                    : 'text-slate-500'
                }`}
              >
                Nominal tetap
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Besar bonus *
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min="1"
                    max={jenisBonus === 'persentase' ? '100' : undefined}
                    value={nilaiBonus}
                    onChange={(e) => setNilaiBonus(e.target.value)}
                    className="w-full px-3.5 py-2 border border-emerald-400 rounded-xl text-xs font-bold text-slate-900"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {jenisBonus === 'persentase' ? '%' : 'Rp'}
                  </span>
                </div>
              </div>

              {jenisBonus === 'persentase' && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Maksimal bonus per setoran
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      Rp
                    </span>
                    <input
                      type="number"
                      min="1"
                      value={maksBonus}
                      onChange={(e) => setMaksBonus(e.target.value)}
                      placeholder="Opsional"
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Syarat */}
          <div className="space-y-3">
            <h2 className="font-bold text-sm text-slate-900">Syarat</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">
                Kategori sampah
              </label>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setKategoriId('')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    kategoriId === ''
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {kategoriId === '' && <Check className="w-3 h-3" />}
                  Semua kategori
                </button>
                {kategoriList.map((kat) => {
                  const active = String(kategoriId) === String(kat.id_kategori);
                  return (
                    <button
                      key={kat.id_kategori}
                      type="button"
                      onClick={() => setKategoriId(String(kat.id_kategori))}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      {kat.nama_kategori}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Minimal berat dalam satu setoran
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={minBerat}
                    onChange={(e) => setMinBerat(e.target.value)}
                    placeholder="0"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    kg
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Batas pemakaian per nasabah
                </label>
                <select
                  value={batasPakai}
                  onChange={(e) => setBatasPakai(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium bg-white"
                >
                  <option value="1">1 kali per nasabah</option>
                  <option value="2">2 kali per nasabah</option>
                  <option value="3">3 kali per nasabah</option>
                  <option value="5">5 kali per nasabah</option>
                  <option value="">Tidak dibatasi</option>
                </select>
              </div>
            </div>
          </div>

          {/* Cara mendapat */}
          <div className="space-y-2.5">
            <h2 className="font-bold text-sm text-slate-900">Cara mendapat</h2>
            <label
              onClick={() => setCaraDapat('klaim')}
              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                caraDapat === 'klaim'
                  ? 'bg-emerald-50/60 border-emerald-500'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                checked={caraDapat === 'klaim'}
                onChange={() => setCaraDapat('klaim')}
                className="mt-1 accent-[#237A46]"
              />
              <div className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700">
                <Ticket className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">Klaim dari katalog</div>
                <div className="text-[11px] text-slate-500">
                  Nasabah menekan Klaim di halaman Voucher.
                </div>
              </div>
            </label>

            <label
              onClick={() => setCaraDapat('otomatis')}
              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                caraDapat === 'otomatis'
                  ? 'bg-emerald-50/60 border-emerald-500'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                checked={caraDapat === 'otomatis'}
                onChange={() => setCaraDapat('otomatis')}
                className="mt-1 accent-[#237A46]"
              />
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  Otomatis saat syarat terpenuhi
                </div>
                <div className="text-[11px] text-slate-500">
                  Dipakai otomatis saat setoran memenuhi syarat tanpa perlu klaim manual.
                </div>
              </div>
            </label>
          </div>

          {/* Berlaku */}
          <div className="space-y-3">
            <h2 className="font-bold text-sm text-slate-900">Berlaku</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Cabang</label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={cabangId}
                    onChange={(e) => setCabangId(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-medium bg-white"
                  >
                    <option value="">Semua cabang</option>
                    {cabangList.map((c) => (
                      <option key={c.id_cabang} value={String(c.id_cabang)}>
                        {c.nama_cabang}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Kuota total
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="1"
                    value={kuotaTotal}
                    onChange={(e) => setKuotaTotal(e.target.value)}
                    placeholder="Kosongkan jika tanpa batas"
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    voucher
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Mulai</label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={mulai}
                    onChange={(e) => setMulai(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Sampai</label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    value={sampai}
                    onChange={(e) => setSampai(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Anggaran bonus
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  Rp
                </span>
                <input
                  type="number"
                  min="1"
                  value={anggaran}
                  onChange={(e) => setAnggaran(e.target.value)}
                  placeholder="Opsional"
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Voucher berhenti otomatis saat total bonus yang dibayar mencapai anggaran.
              </p>
            </div>

            {isEditMode && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                <div>
                  <div className="text-xs font-semibold text-slate-800">Status voucher</div>
                  <div className="text-[11px] text-slate-500">
                    {statusAktif ? 'Aktif sesuai jadwal' : 'Nonaktif / Draf'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusAktif((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                    statusAktif
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {statusAktif ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Live Preview & Cost Estimator */}
        <div className="lg:col-span-5 space-y-5">
          {/* Live Preview */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <h2 className="font-bold text-sm text-slate-900">Pratinjau di aplikasi nasabah</h2>

            <div className="rounded-2xl border border-slate-200 overflow-hidden flex">
              <div className="w-24 bg-[#FDF6E2] flex flex-col items-center justify-center p-3 text-center border-r border-dashed border-amber-300 shrink-0">
                <div className="w-6 h-6 rounded-md bg-amber-400/20 text-amber-700 flex items-center justify-center mb-1">
                  <Ticket className="w-3.5 h-3.5" />
                </div>
                <div className="text-lg font-extrabold text-amber-800 break-words">
                  {jenisBonus === 'persentase'
                    ? `${parsedNilai}%`
                    : formatRupiah(parsedNilai)}
                </div>
                <div className="text-[11px] text-amber-700">bonus</div>
              </div>

              <div className="flex-1 p-3.5 flex flex-col justify-between min-w-0">
                <div>
                  <div className="font-bold text-sm text-slate-900 truncate">
                    {namaVoucher || 'Nama Voucher'}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                    {deskripsi.trim()
                      ? deskripsi
                      : `Bonus ${
                          jenisBonus === 'persentase'
                            ? `${parsedNilai}%`
                            : formatRupiah(parsedNilai)
                        } untuk setoran ${selectedKategoriNama.toLowerCase()}${
                          jenisBonus === 'persentase' && parsedMaks > 0
                            ? `, maksimal ${formatRupiah(parsedMaks)}`
                            : ''
                        }`}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1 text-[10px] text-slate-500">
                    <Ticket className="w-3 h-3 shrink-0" />
                    {minBerat && Number(minBerat) > 0
                      ? `Minimal ${minBerat} kg ${selectedKategoriNama.toLowerCase()}`
                      : `Berlaku untuk ${selectedKategoriNama.toLowerCase()}`}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-400">
                    {mulai || sampai
                      ? `Berlaku ${formatPreviewDate(mulai)} – ${formatPreviewDate(sampai)}`
                      : 'Tanpa batas waktu'}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#237A46] text-white text-[11px] font-semibold shrink-0">
                    {caraDapat === 'klaim' ? '+ Klaim' : 'Otomatis'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Perkiraan biaya */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <h2 className="font-bold text-sm text-slate-900">Perkiraan biaya</h2>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Bonus terbesar per setoran</span>
                <span className="font-bold text-slate-900">
                  {bonusTerbesar > 0 ? formatRupiah(bonusTerbesar) : '-'}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Kalau kuota habis tanpa anggaran</span>
                <span className="font-bold text-slate-900">
                  {tanpaAnggaran > 0 ? formatRupiah(tanpaAnggaran) : '-'}
                </span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Batas dengan anggaran</span>
                <span className="text-sm font-extrabold text-slate-900">
                  {parsedAnggaran > 0 ? formatRupiah(parsedAnggaran) : 'Tidak dibatasi'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-slate-400">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                Bandingkan dengan selisih harga jual sampah ke pengepul sebelum menyimpan.
              </span>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] disabled:opacity-60 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                <Calendar className="w-4 h-4" />
                {submitting
                  ? 'Menyimpan...'
                  : isEditMode
                    ? 'Simpan Perubahan'
                    : 'Simpan dan Jadwalkan'}
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSave(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-60 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
              >
                <FileText className="w-4 h-4 text-slate-500" />
                Simpan sebagai Nonaktif / Draf
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}