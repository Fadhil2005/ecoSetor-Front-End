import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  X,
  Check,
  Search,
  Pencil,
  Trash2,
  Plus,
  ArrowRight,
  ArrowLeft,
  Info,
  Ticket,
  Scale,
  Printer,
  Package,
  AlertCircle,
} from 'lucide-react';
import { usePengurusData } from '../../context/PengurusDataContext';
import { formatRupiah } from '../../utils/formatters';

function formatBerat(b) {
  return `${Number(b || 0).toFixed(1).replace('.', ',')} kg`;
}

function formatDateTimeIndo(isoString) {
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

export default function CatatSetoran() {
  const location = useLocation();
  const { data, loading, error, refreshData, createSetoran } = usePengurusData();

  const initialQuery = location.state?.query || '';
  const passedNasabah = location.state?.nasabah || null;

  const branchName = data?.branch?.nama || 'Cabang EcoSetor';
  const officerName = data?.officer?.nama || 'Pengurus';
  const nasabahList = data?.nasabahList || [];
  const wastePrices = data?.wastePrices || [];

  // Stepper: 1 = Pilih nasabah, 2 = Timbang sampah, 3 = Pratinjau, 4 = Berhasil
  const [step, setStep] = useState(passedNasabah ? 2 : 1);
  const [searchNasabah, setSearchNasabah] = useState(initialQuery);
  const [selectedNasabahId, setSelectedNasabahId] = useState(
    passedNasabah?.nasabahId || null
  );
  const [fallbackNasabah, setFallbackNasabah] = useState(passedNasabah);

  const [selectedVoucherId, setSelectedVoucherId] = useState('none');
  const [selectedJenisId, setSelectedJenisId] = useState('');
  const [beratInput, setBeratInput] = useState('1.0');
  const [daftarSampah, setDaftarSampah] = useState([]);

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [savedReceipt, setSavedReceipt] = useState(null);

  // Sinkronkan pilihan jenis sampah pertama setelah harga termuat
  useEffect(() => {
    if (!selectedJenisId && wastePrices.length > 0) {
      setSelectedJenisId(wastePrices[0].id);
    }
  }, [wastePrices, selectedJenisId]);

  const selectedNasabah = useMemo(() => {
    if (selectedNasabahId) {
      const found = nasabahList.find((n) => n.nasabahId === selectedNasabahId);
      if (found) return found;
    }
    return fallbackNasabah || null;
  }, [nasabahList, selectedNasabahId, fallbackNasabah]);

  const filteredNasabah = useMemo(() => {
    const q = searchNasabah.trim().toLowerCase();
    if (!q) return nasabahList;
    return nasabahList.filter(
      (n) =>
        n.nama.toLowerCase().includes(q) ||
        n.id.toLowerCase().includes(q) ||
        n.alamat.toLowerCase().includes(q)
    );
  }, [nasabahList, searchNasabah]);

  const activeJenis =
    wastePrices.find((j) => j.id === selectedJenisId) || wastePrices[0] || null;

  const handleSelectNasabah = (nsb) => {
    setSelectedNasabahId(nsb.nasabahId);
    setFallbackNasabah(nsb);
    setSelectedVoucherId(nsb.vouchers?.[0]?.id || 'none');
    setSubmitError('');
    setStep(2);
  };

  const handleTambahDaftar = () => {
    if (!activeJenis) return;
    const beratNum = parseFloat(String(beratInput).replace(',', '.'));
    if (!beratNum || beratNum <= 0) return;

    setDaftarSampah((prev) => {
      const existing = prev.find((item) => item.id === activeJenis.id);
      if (existing) {
        return prev.map((item) =>
          item.id === activeJenis.id
            ? { ...item, berat: Number((item.berat + beratNum).toFixed(2)) }
            : item
        );
      }
      return [
        ...prev,
        {
          id: activeJenis.id,
          jenisSampahId: activeJenis.jenisSampahId,
          kategoriId: activeJenis.kategoriId,
          nama: activeJenis.nama,
          kategori: activeJenis.kategori,
          harga: activeJenis.harga,
          berat: Number(beratNum.toFixed(2)),
        },
      ];
    });
    setBeratInput('1.0');
  };

  const handleRemoveItem = (id) => {
    setDaftarSampah((prev) => prev.filter((item) => item.id !== id));
  };

  // Perhitungan pratinjau otomatis
  const totalBerat = daftarSampah.reduce((acc, item) => acc + item.berat, 0);
  const nilaiSampah = daftarSampah.reduce(
    (acc, item) => acc + Math.round(item.berat * item.harga),
    0
  );

  const activeVoucher =
    selectedNasabah?.vouchers?.find((v) => v.id === selectedVoucherId) || null;

  const voucherCalc = useMemo(() => {
    if (!activeVoucher) {
      return { eligible: false, bonus: 0, nilaiKategori: 0, reason: '' };
    }

    const filterByCategory = Boolean(activeVoucher.kategoriId);
    const eligibleItems = filterByCategory
      ? daftarSampah.filter(
          (i) =>
            Number(i.kategoriId) === Number(activeVoucher.kategoriId) ||
            i.kategori === activeVoucher.kategoriSyarat
        )
      : daftarSampah;

    const beratEligible = eligibleItems.reduce((acc, i) => acc + i.berat, 0);
    const nilaiEligible = eligibleItems.reduce(
      (acc, i) => acc + Math.round(i.berat * i.harga),
      0
    );
    const minBerat = Number(activeVoucher.minBerat || 0);

    if (eligibleItems.length === 0) {
      return {
        eligible: false,
        bonus: 0,
        nilaiKategori: 0,
        reason: filterByCategory
          ? `Belum ada sampah kategori ${activeVoucher.kategoriSyarat} di daftar.`
          : 'Daftar sampah masih kosong.',
      };
    }

    if (beratEligible < minBerat) {
      return {
        eligible: false,
        bonus: 0,
        nilaiKategori: nilaiEligible,
        reason: `Minimal ${formatBerat(minBerat)}${
          filterByCategory ? ` kategori ${activeVoucher.kategoriSyarat}` : ''
        } (saat ini ${formatBerat(beratEligible)}).`,
      };
    }

    let bonus = 0;
    if (activeVoucher.jenisBonus === 'persentase' || activeVoucher.persen > 0) {
      const raw = Math.round((nilaiEligible * Number(activeVoucher.persen || 0)) / 100);
      bonus = activeVoucher.maksBonus ? Math.min(activeVoucher.maksBonus, raw) : raw;
    } else {
      bonus = Number(activeVoucher.nominalTetap || 0);
    }

    return {
      eligible: true,
      bonus,
      nilaiKategori: nilaiEligible,
      reason: '',
    };
  }, [activeVoucher, daftarSampah]);

  const bonusVoucher = voucherCalc.bonus;
  const nilaiKategoriVoucher = voucherCalc.nilaiKategori;
  const totalMasukSaldo = nilaiSampah + bonusVoucher;
  const saldoSaatIni = Number(
    selectedNasabah?.saldoBuku ?? selectedNasabah?.saldo ?? 0
  );
  const saldoSesudah = saldoSaatIni + totalMasukSaldo;

  const handleSimpanSetoran = async () => {
    if (!selectedNasabah || daftarSampah.length === 0) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const payload = {
        nasabahId: selectedNasabah.nasabahId,
        items: daftarSampah.map((item) => ({
          jenisSampahId: item.jenisSampahId,
          berat: item.berat,
        })),
        voucherNasabahId:
          activeVoucher && voucherCalc.eligible
            ? activeVoucher.voucherNasabahId
            : null,
      };

      const res = await createSetoran(payload);
      const saved = res?.data || {};

      const nilaiSampahFinal = Number(saved.total_nilai_sampah ?? nilaiSampah);
      const bonusFinal = Number(saved.total_bonus ?? bonusVoucher);
      const nominalFinal = Number(
        saved.nominal ?? nilaiSampahFinal + bonusFinal
      );
      const saldoSebelumFinal = Number(saved.saldo_sebelum ?? saldoSaatIni);
      const saldoSesudahFinal = Number(
        saved.saldo_sesudah ?? saldoSebelumFinal + nominalFinal
      );

      setSavedReceipt({
        noTransaksi: saved.nomor_transaksi || `STR-${saved.id_transaksi || ''}`,
        waktu: formatDateTimeIndo(saved.tanggal_transaksi),
        nasabahNama: selectedNasabah.nama,
        nasabahNo: selectedNasabah.id,
        items: [...daftarSampah],
        totalBerat: Number(saved.total_berat ?? totalBerat),
        nilaiSampah: nilaiSampahFinal,
        bonusVoucher: bonusFinal,
        voucherNama:
          bonusFinal > 0
            ? activeVoucher?.nama || 'Bonus Voucher Sistem'
            : null,
        voucherDetail:
          bonusFinal > 0 && activeVoucher
            ? activeVoucher.persen
              ? `${activeVoucher.persen}% dari nilai ${activeVoucher.kategoriSyarat.toLowerCase()} ${formatRupiah(
                  nilaiKategoriVoucher
                )}`
              : activeVoucher.deskripsi
            : 'Bonus otomatis diterapkan sistem',
        totalMasukSaldo: nominalFinal,
        saldoSebelum: saldoSebelumFinal,
        saldoSesudah: saldoSesudahFinal,
      });

      setShowConfirmModal(false);
      setStep(4);
    } catch (err) {
      setSubmitError(err.message || 'Gagal menyimpan setoran sampah.');
      setShowConfirmModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat data nasabah dan daftar harga sampah...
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

  // LAYAR 4: SETORAN BERHASIL DISIMPAN
  if (step === 4 && savedReceipt) {
    return (
      <div className="max-w-2xl mx-auto py-4 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <Check className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Setoran berhasil disimpan</h1>
          <p className="text-xs text-slate-500">
            Nota {savedReceipt.noTransaksi}{' '}
            {savedReceipt.bonusVoucher > 0
              ? `dengan bonus ${formatRupiah(savedReceipt.bonusVoucher)} `
              : ''}
            sudah masuk ke akun {savedReceipt.nasabahNama}.
            <br />
            Saldonya sekarang {formatRupiah(savedReceipt.saldoSesudah)}.
          </p>
        </div>

        {/* Nota Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="font-bold text-sm text-slate-900">EcoSetor</div>
              <div className="text-[11px] text-slate-400">{branchName}</div>
              <div className="text-lg font-extrabold text-slate-900 mt-2">Nota Setoran</div>
            </div>
            <div className="text-right space-y-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-emerald-500 text-emerald-700 text-[11px] font-semibold">
                <Check className="w-3 h-3" />
                Tercatat
              </span>
              <div className="text-xs font-bold text-slate-800">
                {savedReceipt.noTransaksi}
              </div>
              <div className="text-[11px] text-slate-400">{savedReceipt.waktu}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-dashed border-slate-200 text-xs">
            <div>
              <div className="text-[11px] text-slate-400">Nasabah</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {savedReceipt.nasabahNama}
              </div>
              <div className="text-[11px] text-slate-400">{savedReceipt.nasabahNo}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Dicatat oleh</div>
              <div className="font-bold text-slate-900 mt-0.5">{officerName}</div>
              <div className="text-[11px] text-slate-400">Pengurus</div>
            </div>
          </div>

          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-y border-slate-100 text-[11px] text-slate-400">
                <th className="py-2">Jenis sampah</th>
                <th className="py-2 text-right">Berat</th>
                <th className="py-2 text-right">Harga per kg</th>
                <th className="py-2 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {savedReceipt.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3">
                    <div className="font-semibold text-slate-900">{item.nama}</div>
                    <div className="text-[11px] text-slate-400">{item.kategori}</div>
                  </td>
                  <td className="py-3 text-right text-slate-700">
                    {formatBerat(item.berat)}
                  </td>
                  <td className="py-3 text-right text-slate-700">
                    {formatRupiah(item.harga)}
                  </td>
                  <td className="py-3 text-right font-semibold text-slate-900">
                    {formatRupiah(Math.round(item.berat * item.harga))}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-50 font-bold text-slate-900">
                <td className="py-3 px-2 rounded-l-lg">Total setoran</td>
                <td className="py-3 text-right">
                  {formatBerat(savedReceipt.totalBerat)}
                </td>
                <td className="py-3" />
                <td className="py-3 px-2 text-right rounded-r-lg">
                  {formatRupiah(savedReceipt.nilaiSampah)}
                </td>
              </tr>
            </tfoot>
          </table>

          {savedReceipt.bonusVoucher > 0 && (
            <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-xl p-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-white text-emerald-700">
                  <Ticket className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Bonus voucher: {savedReceipt.voucherNama}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {savedReceipt.voucherDetail}
                  </div>
                </div>
              </div>
              <div className="text-sm font-extrabold text-emerald-700">
                +{formatRupiah(savedReceipt.bonusVoucher)}
              </div>
            </div>
          )}

          <div className="bg-[#FAF4DE] rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-slate-500">
                Saldo sebelum → Saldo sesudah
              </div>
              <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                {formatRupiah(savedReceipt.saldoSebelum)} →{' '}
                {formatRupiah(savedReceipt.saldoSesudah)}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-slate-500">Setoran dan bonus</div>
              <div className="text-base font-extrabold text-emerald-800">
                +{formatRupiah(savedReceipt.totalMasukSaldo)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setDaftarSampah([]);
              setSelectedNasabahId(null);
              setFallbackNasabah(null);
              setSelectedVoucherId('none');
              setSavedReceipt(null);
              setSubmitError('');
              setStep(1);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Catat Setoran Baru
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold"
          >
            <Printer className="w-4 h-4" />
            Cetak Nota
          </button>
          <Link
            to="/pengurus"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-emerald-800 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Catat setoran</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Nilai rupiah, bonus voucher, dan saldo dihitung otomatis.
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

      {submitError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{submitError}</span>
        </div>
      )}

      {/* Stepper Indicator */}
      <div className="flex items-center gap-3 text-xs font-semibold">
        <div className="flex items-center gap-2 text-emerald-800">
          <span className="w-6 h-6 rounded-full bg-[#237A46] text-white flex items-center justify-center">
            {step > 1 ? <Check className="w-3.5 h-3.5" /> : '1'}
          </span>
          <span>Pilih nasabah</span>
        </div>
        <div className="w-12 h-0.5 bg-emerald-600/40" />
        <div
          className={`flex items-center gap-2 ${
            step >= 2 ? 'text-emerald-800' : 'text-slate-400'
          }`}
        >
          <span
            className={`w-6 h-6 rounded-full flex items-center justify-center ${
              step >= 2 ? 'bg-[#237A46] text-white' : 'bg-slate-200 text-slate-500'
            }`}
          >
            {step > 2 ? <Check className="w-3.5 h-3.5" /> : '2'}
          </span>
          <span>Timbang sampah</span>
        </div>
        <div className="w-12 h-0.5 bg-slate-200" />
        <div
          className={`flex items-center gap-2 ${
            step === 3 ? 'text-emerald-800' : 'text-slate-400'
          }`}
        >
          <span
            className={`w-6 h-6 rounded-full flex items-center justify-center ${
              step === 3 ? 'bg-[#237A46] text-white' : 'bg-slate-200 text-slate-500'
            }`}
          >
            3
          </span>
          <span>Pratinjau</span>
        </div>
      </div>

      {/* STEP 1: PILIH NASABAH */}
      {(step === 1 || !selectedNasabah) && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 max-w-2xl space-y-4">
          <h2 className="font-bold text-slate-900">Cari & pilih nasabah</h2>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Ketik nama, nomor nasabah, atau alamat"
              value={searchNasabah}
              onChange={(e) => setSearchNasabah(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs"
            />
          </div>

          {filteredNasabah.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl space-y-2">
              <p>
                {nasabahList.length === 0
                  ? `Belum ada nasabah terdaftar di ${branchName}.`
                  : 'Nasabah tidak ditemukan.'}
              </p>
              <Link
                to="/pengurus/register-nasabah"
                className="inline-block text-emerald-700 font-semibold hover:underline"
              >
                + Daftarkan nasabah baru
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredNasabah.map((nsb) => (
                <div key={nsb.nasabahId} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-amber-100 text-amber-800 font-bold text-xs flex items-center justify-center shrink-0">
                      {nsb.inisial}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-xs text-slate-900 truncate">
                        {nsb.nama}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {nsb.id}, {nsb.alamat} • Saldo {formatRupiah(nsb.saldoBuku ?? nsb.saldo)}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectNasabah(nsb)}
                    className="px-3.5 py-1.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-lg text-xs font-semibold shrink-0"
                  >
                    Pilih
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* STEP 2 & STEP 3 GRID */}
      {(step === 2 || step === 3) && selectedNasabah && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT MAIN AREA */}
          <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
            {step === 2 ? (
              <>
                {/* Selected Nasabah Box */}
                <div className="bg-slate-50/90 rounded-2xl p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#E8D59E] text-amber-900 font-bold text-sm flex items-center justify-center shrink-0">
                      {selectedNasabah.inisial}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">
                          {selectedNasabah.nama}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-medium">
                          <Check className="w-3 h-3" />
                          {selectedNasabah.status}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5 truncate">
                        {selectedNasabah.id}, {selectedNasabah.alamat}
                      </div>
                      <button
                        type="button"
                        onClick={() => setStep(1)}
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
                      >
                        <Pencil className="w-3 h-3" />
                        Ganti
                      </button>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] text-slate-400">Saldo saat ini</div>
                    <div className="text-base font-extrabold text-slate-900">
                      {formatRupiah(saldoSaatIni)}
                    </div>
                  </div>
                </div>

                {/* Voucher Nasabah */}
                {selectedNasabah.vouchers?.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-bold text-sm text-slate-900">
                        Voucher {selectedNasabah.nama}
                      </h3>
                      <span className="text-[11px] text-slate-400">
                        Voucher otomatis dihitung sistem jika syarat terpenuhi.
                      </span>
                    </div>

                    {selectedNasabah.vouchers.map((v) => {
                      const active = selectedVoucherId === v.id;
                      return (
                        <label
                          key={v.id}
                          onClick={() => setSelectedVoucherId(v.id)}
                          className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                            active
                              ? 'bg-emerald-50/60 border-emerald-500'
                              : 'border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <input
                              type="radio"
                              checked={active}
                              onChange={() => setSelectedVoucherId(v.id)}
                              className="accent-[#237A46]"
                            />
                            <div className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700">
                              <Ticket className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-slate-900">
                                {v.nama}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {v.deskripsi}
                                {v.minBerat > 0 ? ` Min. ${formatBerat(v.minBerat)}.` : ''}
                              </div>
                            </div>
                          </div>
                          {active && (
                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 shrink-0">
                              <Check className="w-3.5 h-3.5" />
                              Dipilih
                            </span>
                          )}
                        </label>
                      );
                    })}

                    <label
                      onClick={() => setSelectedVoucherId('none')}
                      className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                        selectedVoucherId === 'none'
                          ? 'bg-slate-50 border-slate-400'
                          : 'border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <input
                        type="radio"
                        checked={selectedVoucherId === 'none'}
                        onChange={() => setSelectedVoucherId('none')}
                        className="accent-[#237A46]"
                      />
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          Tidak pakai voucher
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Pilih kalau nasabah ingin menyimpan vouchernya untuk setoran lain.
                        </div>
                      </div>
                    </label>
                  </div>
                )}

                {/* Pilih Jenis Sampah Grid */}
                <div className="space-y-3">
                  <h3 className="font-bold text-sm text-slate-900">Pilih jenis sampah</h3>
                  {wastePrices.length === 0 ? (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                      Daftar jenis & harga sampah belum tersedia. Hubungi admin pusat.
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {wastePrices.map((jenis) => {
                          const isSelected = jenis.id === activeJenis?.id;
                          const sudahDiDaftar = daftarSampah.some(
                            (d) => d.id === jenis.id
                          );
                          return (
                            <button
                              key={jenis.id}
                              type="button"
                              onClick={() => setSelectedJenisId(jenis.id)}
                              className={`p-3 rounded-xl border text-left flex items-center justify-between transition-all ${
                                isSelected
                                  ? 'bg-emerald-50/70 border-emerald-600 ring-1 ring-emerald-600/20'
                                  : 'bg-white border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                                  <Package className="w-3.5 h-3.5" />
                                </span>
                                <div className="truncate">
                                  <div className="text-xs font-bold text-slate-900 truncate">
                                    {jenis.nama}
                                  </div>
                                  <div className="text-[11px] text-emerald-700">
                                    {sudahDiDaftar
                                      ? '✓ Sudah di daftar'
                                      : `${formatRupiah(jenis.harga)} per kg`}
                                  </div>
                                </div>
                              </div>
                              {isSelected && (
                                <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Input Berat & Subtotal */}
                      {activeJenis && (
                        <div className="bg-slate-50/90 rounded-2xl p-4 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label className="block text-xs font-medium text-slate-600 mb-1">
                                Berat {activeJenis.nama}
                              </label>
                              <div className="relative">
                                <input
                                  type="number"
                                  step="0.1"
                                  min="0.1"
                                  value={beratInput}
                                  onChange={(e) => setBeratInput(e.target.value)}
                                  className="w-full px-3.5 py-2 bg-white border border-emerald-500 rounded-xl text-sm font-bold text-slate-900"
                                />
                                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                                  kg
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-400 mt-1">
                                Isi berat sesuai hasil timbangan (contoh: 1.5).
                              </p>
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-slate-600 mb-1">
                                Subtotal
                              </label>
                              <div className="px-3.5 py-2 bg-white border border-slate-200 rounded-xl text-sm font-extrabold text-slate-900">
                                {formatRupiah(
                                  Math.round(
                                    (parseFloat(String(beratInput).replace(',', '.')) ||
                                      0) * activeJenis.harga
                                  )
                                )}
                              </div>
                              <p className="text-[11px] text-slate-400 mt-1">
                                {beratInput || 0} kg × {formatRupiah(activeJenis.harga)}
                              </p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleTambahDaftar}
                            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-xs font-semibold text-slate-800"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Tambah ke Daftar
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Daftar Sampah Table */}
                <div className="space-y-3">
                  <h3 className="font-bold text-sm text-slate-900">
                    Daftar sampah ({daftarSampah.length} jenis)
                  </h3>
                  {daftarSampah.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                      Belum ada sampah yang ditambahkan. Pilih jenis sampah di atas lalu klik Tambah ke Daftar.
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr className="border-b border-slate-100 text-[11px] text-slate-400">
                            <th className="py-2">Jenis sampah</th>
                            <th className="py-2 text-right">Berat</th>
                            <th className="py-2 text-right">Harga per kg</th>
                            <th className="py-2 text-right">Subtotal</th>
                            <th className="py-2 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {daftarSampah.map((item) => (
                            <tr key={item.id}>
                              <td className="py-3">
                                <div className="font-semibold text-slate-900">
                                  {item.nama}
                                </div>
                                <div className="text-[11px] text-slate-400">
                                  {item.kategori}
                                </div>
                              </td>
                              <td className="py-3 text-right font-medium">
                                {formatBerat(item.berat)}
                              </td>
                              <td className="py-3 text-right text-slate-600">
                                {formatRupiah(item.harga)}
                              </td>
                              <td className="py-3 text-right font-bold text-slate-900">
                                {formatRupiah(Math.round(item.berat * item.harga))}
                              </td>
                              <td className="py-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveItem(item.id)}
                                  className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="bg-slate-50 font-bold text-slate-900">
                            <td className="py-3 px-2 rounded-l-lg">Total sementara</td>
                            <td className="py-3 text-right">
                              {formatBerat(totalBerat)}
                            </td>
                            <td className="py-3" />
                            <td className="py-3 text-right">
                              {formatRupiah(nilaiSampah)}
                            </td>
                            <td className="py-3 rounded-r-lg" />
                          </tr>
                        </tfoot>
                      </table>
                    </div>
                  )}
                </div>
              </>
            ) : (
              /* STEP 3: PERIKSA LAGI SEBELUM DISIMPAN */
              <div className="space-y-5">
                <div>
                  <h2 className="font-bold text-base text-slate-900">
                    Periksa lagi sebelum disimpan
                  </h2>
                  <p className="text-xs text-slate-400">
                    Pastikan jenis dan berat sama dengan hasil timbangan.
                  </p>
                </div>

                <div className="bg-slate-50/90 rounded-2xl p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#E8D59E] text-amber-900 font-bold text-sm flex items-center justify-center">
                      {selectedNasabah.inisial}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-900">
                        {selectedNasabah.nama}
                      </div>
                      <div className="text-xs text-slate-400">
                        {selectedNasabah.id}, {selectedNasabah.alamat}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-400">Saldo saat ini</div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {formatRupiah(saldoSaatIni)}
                    </div>
                  </div>
                </div>

                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-[11px] text-slate-400">
                      <th className="py-2">Jenis sampah</th>
                      <th className="py-2 text-right">Berat</th>
                      <th className="py-2 text-right">Harga per kg</th>
                      <th className="py-2 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {daftarSampah.map((item) => (
                      <tr key={item.id}>
                        <td className="py-3">
                          <div className="font-semibold text-slate-900">
                            {item.nama}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            {item.kategori}
                          </div>
                        </td>
                        <td className="py-3 text-right">{formatBerat(item.berat)}</td>
                        <td className="py-3 text-right">
                          {formatRupiah(item.harga)}
                        </td>
                        <td className="py-3 text-right font-bold">
                          {formatRupiah(Math.round(item.berat * item.harga))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-slate-50 font-bold">
                      <td className="py-3 px-2 rounded-l-lg">Nilai sampah</td>
                      <td className="py-3 text-right">{formatBerat(totalBerat)}</td>
                      <td className="py-3" />
                      <td className="py-3 px-2 text-right rounded-r-lg">
                        {formatRupiah(nilaiSampah)}
                      </td>
                    </tr>
                  </tfoot>
                </table>

                {activeVoucher && voucherCalc.eligible && bonusVoucher > 0 && (
                  <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Bonus voucher: {activeVoucher.nama}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {activeVoucher.persen
                          ? `${activeVoucher.persen}% dari nilai ${activeVoucher.kategoriSyarat.toLowerCase()} ${formatRupiah(
                              nilaiKategoriVoucher
                            )}`
                          : activeVoucher.deskripsi}
                      </div>
                    </div>
                    <div className="text-base font-extrabold text-emerald-700">
                      +{formatRupiah(bonusVoucher)}
                    </div>
                  </div>
                )}

                {activeVoucher && !voucherCalc.eligible && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-800">
                    <strong>Voucher {activeVoucher.nama} belum memenuhi syarat:</strong>{' '}
                    {voucherCalc.reason} Setoran tetap dapat disimpan tanpa menggunakan voucher ini.
                  </div>
                )}

                <div className="bg-[#FAF4DE] rounded-xl p-4 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-slate-500">
                      Saldo sebelum → Saldo sesudah
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                      {formatRupiah(saldoSaatIni)} → {formatRupiah(saldoSesudah)}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-500">Setoran dan bonus</div>
                    <div className="text-base font-extrabold text-emerald-800">
                      +{formatRupiah(totalMasukSaldo)}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* RIGHT SUMMARY SIDEBAR */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <h2 className="font-bold text-base text-slate-900">Ringkasan setoran</h2>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex justify-between gap-2">
                <span className="text-slate-500">Nasabah</span>
                <span className="font-bold text-slate-900 text-right">
                  {selectedNasabah.nama}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Jumlah jenis sampah</span>
                <span className="font-bold text-slate-900">
                  {daftarSampah.length} jenis
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Total berat</span>
                <span className="font-bold text-slate-900">
                  {formatBerat(totalBerat)}
                </span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Nilai sampah</span>
                <span className="font-bold text-slate-900">
                  {formatRupiah(nilaiSampah)}
                </span>
              </div>
              {activeVoucher && (
                <div className="py-2.5 flex justify-between gap-2">
                  <span className="text-slate-500">Voucher</span>
                  <span className="font-bold text-emerald-700 text-right">
                    {activeVoucher.nama}
                  </span>
                </div>
              )}
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Estimasi bonus</span>
                <span className="font-bold text-emerald-700">
                  {bonusVoucher > 0 ? `+${formatRupiah(bonusVoucher)}` : 'Rp0'}
                </span>
              </div>
              <div className="py-3 flex justify-between items-center">
                <span className="text-slate-600 font-medium">Total masuk saldo</span>
                <span className="text-lg font-extrabold text-slate-900">
                  {formatRupiah(totalMasukSaldo)}
                </span>
              </div>
            </div>

            <div className="bg-[#FAF4DE] rounded-xl p-3.5 text-center">
              <div className="text-[11px] text-slate-500">
                Saldo sebelum → Saldo sesudah
              </div>
              <div className="text-sm font-extrabold text-slate-900 mt-0.5">
                {formatRupiah(saldoSaatIni)} → {formatRupiah(saldoSesudah)}
              </div>
            </div>

            {step === 2 ? (
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={daftarSampah.length === 0}
                  onClick={() => {
                    setSubmitError('');
                    setStep(3);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] disabled:bg-slate-300 text-white rounded-xl text-xs font-semibold"
                >
                  Lanjut ke Pratinjau
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Kembali
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setShowConfirmModal(true)}
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] disabled:opacity-60 text-white rounded-xl text-xs font-semibold"
                >
                  <Check className="w-4 h-4" />
                  {submitting ? 'Menyimpan...' : 'Simpan Setoran'}
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setStep(2)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Ubah Data
                </button>
              </div>
            )}

            <div className="flex items-start gap-1.5 text-[11px] text-slate-400">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                {step === 2
                  ? 'Setoran belum tersimpan sampai kamu menekan Simpan di langkah Pratinjau.'
                  : 'Nota dan bonus langsung masuk ke akun nasabah setelah disimpan.'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI SIMPAN SETORAN */}
      {showConfirmModal && selectedNasabah && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <Scale className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">Simpan setoran ini?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Setoran <strong>{formatRupiah(nilaiSampah)}</strong> (
                {formatBerat(totalBerat)})
                {bonusVoucher > 0 && activeVoucher && (
                  <>
                    {' '}
                    dan bonus {activeVoucher.nama}{' '}
                    <strong>{formatRupiah(bonusVoucher)}</strong>
                  </>
                )}{' '}
                untuk <strong>{selectedNasabah.nama}</strong> akan disimpan. Saldonya berubah
                dari {formatRupiah(saldoSaatIni)} menjadi{' '}
                <strong>{formatRupiah(saldoSesudah)}</strong>.
              </p>
              <p className="text-[11px] text-slate-400">
                Setelah disimpan, nota dan saldo langsung masuk ke akun nasabah.
              </p>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Periksa Lagi
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleSimpanSetoran}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#237A46] hover:bg-[#1B6137] disabled:opacity-60 text-white rounded-xl text-xs font-semibold"
              >
                <Check className="w-4 h-4" />
                {submitting ? 'Menyimpan...' : 'Ya, Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}