import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Landmark,
  Smartphone,
  Banknote,
  CheckCircle2,
  Clock,
  Plus,
  ArrowRight,
  Info,
  ShieldCheck,
  Check,
  Lock,
  AlertCircle,
} from 'lucide-react';
import NasabahLayout, { NasabahPageBanner } from '../../layouts/NasabahLayout';
import { useNasabahData } from '../../context/NasabahDataContext';
import { formatRupiah } from '../../utils/formatters';

export default function CairkanSaldo() {
  const { data, loading, createWithdrawal } = useNasabahData();
  const navigate = useNavigate();

  const [selectedId, setSelectedId] = useState('');
  const [amountInput, setAmountInput] = useState('100000');
  const [formError, setFormError] = useState('');

  // Modal Konfirmasi PIN (6 kotak)
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinDigits, setPinDigits] = useState(['', '', '', '', '', '']);
  const [pinError, setPinError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const pinRefs = useRef([]);

  if (loading || !data) {
    return (
      <NasabahLayout>
        <div className="max-w-6xl mx-auto px-5 py-16 text-sm text-gray-500">
          Memuat halaman pencairan saldo...
        </div>
      </NasabahLayout>
    );
  }

  const { profile, accounts } = data;

  const cashOption = {
    id: 'cash',
    type: 'cash',
    maskedNumber: 'Tunai di cabang',
    ownerName: '',
    status: 'verified',
    fee: 0,
    subtitleWithdraw: `Datang ke ${profile.branchName} saat jadwal buka, dilayani pengurus. Tanpa biaya.`,
  };

  const allMethods = [...accounts, cashOption];
  const selectedMethod =
    allMethods.find((m) => m.id === selectedId && m.status === 'verified') ||
    allMethods.find((m) => m.status === 'verified');

  const numericAmount = Number(amountInput.replace(/\D/g, '')) || 0;
  const adminFee = selectedMethod?.fee || 0;
  const receivedAmount = Math.max(0, numericAmount - adminFee);
  const remainingSaldo = Math.max(0, profile.saldo - numericAmount);

  const handleContinue = () => {
    setFormError('');
    if (!selectedMethod) {
      setFormError('Pilih tujuan pencairan terlebih dahulu.');
      return;
    }
    if (numericAmount < 20000) {
      setFormError('Minimal pencairan adalah Rp20.000.');
      return;
    }
    if (numericAmount > profile.saldo) {
      setFormError('Nominal pencairan melebihi saldo tersedia.');
      return;
    }
    setPinDigits(['', '', '', '', '', '']);
    setPinError('');
    setShowPinModal(true);
    setTimeout(() => pinRefs.current[0]?.focus(), 50);
  };

  const handlePinChange = (index, val) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...pinDigits];
    next[index] = digit;
    setPinDigits(next);
    setPinError('');
    if (digit && index < 5) {
      pinRefs.current[index + 1]?.focus();
    }
  };

  const handlePinKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !pinDigits[index] && index > 0) {
      pinRefs.current[index - 1]?.focus();
    }
  };

  const handleConfirmPin = async (e) => {
    e.preventDefault();
    const pin = pinDigits.join('');
    if (pin.length < 6) {
      setPinError('Masukkan 6 angka PIN transaksi.');
      return;
    }

    setSubmitting(true);
    setPinError('');
    try {
      const receipt = await createWithdrawal({
        method: selectedMethod,
        amount: numericAmount,
        pin,
      });
      setShowPinModal(false);
      navigate(`/nasabah/pencairan/${receipt.id}`, { state: { receipt } });
    } catch (err) {
      setPinError(err.message || 'Gagal mengajukan pencairan.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickPresets = [
    { label: 'Rp50.000', value: 50000 },
    { label: 'Rp100.000', value: 100000 },
    { label: `Seluruh saldo, ${formatRupiah(profile.saldo)}`, value: profile.saldo },
  ];

  return (
    <NasabahLayout>
      <NasabahPageBanner>
        <h1 className="text-2xl sm:text-3xl font-bold">Cairkan saldo</h1>
        <p className="text-sm text-emerald-100/80 mt-1">
          Pindahkan saldo ke rekening bank atau e-wallet, atau ambil tunai di cabang.
        </p>
      </NasabahPageBanner>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Form Kiri */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm space-y-6">
          {/* Saldo Tersedia */}
          <div className="p-5 rounded-2xl bg-[#FEF6DF] border border-amber-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-amber-200/80 text-amber-900 flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-amber-900/70">Saldo tersedia</p>
                <p className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                  {formatRupiah(profile.saldo)}
                </p>
              </div>
            </div>
            <p className="text-xs text-amber-900/75 sm:max-w-[230px] sm:text-right leading-relaxed">
              {profile.saldoNote}
            </p>
          </div>

          {/* Pilih Tujuan Pencairan */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-bold text-gray-900 text-sm sm:text-base">Cairkan ke</h2>
              <Link
                to="/nasabah/profil?tambahRekening=1"
                className="inline-flex items-center gap-1 text-xs font-semibold text-eco-primary hover:underline"
              >
                Tambah rekening atau e-wallet
                <Plus className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-3">
              {allMethods.map((method) => {
                const isDisabled = method.status !== 'verified';
                const isSelected = selectedMethod?.id === method.id;

                return (
                  <label
                    key={method.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border transition ${
                      isDisabled
                        ? 'bg-gray-50 border-gray-200 opacity-75 cursor-not-allowed'
                        : isSelected
                          ? 'border-eco-primary bg-eco-soft/30 ring-1 ring-eco-primary cursor-pointer'
                          : 'border-gray-200 hover:border-gray-300 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="withdrawalMethod"
                        disabled={isDisabled}
                        checked={isSelected}
                        onChange={() => setSelectedId(method.id)}
                        className="accent-eco-primary w-4 h-4"
                      />
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          method.type === 'cash'
                            ? 'bg-amber-50 text-amber-700'
                            : isSelected
                              ? 'bg-white text-eco-primary border border-emerald-200'
                              : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {method.type === 'bank' ? (
                          <Landmark className="w-4 h-4" />
                        ) : method.type === 'ewallet' ? (
                          <Smartphone className="w-4 h-4" />
                        ) : (
                          <Banknote className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{method.maskedNumber}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{method.subtitleWithdraw}</p>
                      </div>
                    </div>

                    {method.type !== 'cash' && (
                      <span
                        className={`inline-flex items-center gap-1 self-start sm:self-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                          method.status === 'verified'
                            ? 'text-eco-primary'
                            : method.status === 'rejected'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200/80'
                        }`}
                      >
                        {method.status === 'verified' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {method.statusLabel}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>

          {/* Isi Nominal */}
          <div className="pt-4 border-t border-gray-100">
            <h2 className="font-bold text-gray-900 text-sm sm:text-base mb-3">Isi nominal</h2>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Nominal pencairan
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-semibold text-gray-500">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={numericAmount ? numericAmount.toLocaleString('id-ID') : ''}
                onChange={(e) => {
                  setAmountInput(e.target.value.replace(/\D/g, ''));
                  setFormError('');
                }}
                placeholder="0"
                className="w-full pl-11 pr-4 py-3 text-lg font-bold text-gray-900 rounded-xl border border-eco-primary focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
              />
            </div>
            <p className="text-[11px] text-gray-500 mt-1.5">
              Minimal Rp20.000. Maksimal {formatRupiah(profile.saldo)} sesuai saldo tersedia.
            </p>

            {/* Quick Presets */}
            <div className="mt-3 flex flex-wrap gap-2">
              {quickPresets.map((preset) => {
                const active = numericAmount === preset.value;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setAmountInput(String(preset.value));
                      setFormError('');
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                      active
                        ? 'bg-eco-soft text-eco-primary border-eco-primary'
                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5" />}
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {formError && (
              <p className="mt-3 text-xs text-red-600 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4" />
                {formError}
              </p>
            )}
          </div>
        </div>

        {/* Ringkasan Pencairan (Kanan) */}
        <aside className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
          <h2 className="font-bold text-gray-900 text-base mb-4">Ringkasan pencairan</h2>

          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-gray-500 text-xs sm:text-sm">Saldo berkurang</dt>
              <dd className="font-semibold text-gray-900">{formatRupiah(numericAmount)}</dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-gray-500 text-xs sm:text-sm">Biaya admin</dt>
              <dd className="font-semibold text-gray-900">
                {adminFee > 0 ? `-${formatRupiah(adminFee)}` : 'Rp0'}
              </dd>
            </div>
            <div className="pt-3 border-t border-gray-100 flex justify-between items-baseline gap-2">
              <dt className="text-gray-600 text-xs sm:text-sm">
                {selectedMethod?.type === 'cash' ? 'Diterima tunai' : 'Diterima di rekening'}
              </dt>
              <dd className="text-xl font-extrabold text-gray-900">
                {formatRupiah(receivedAmount)}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-gray-500 text-xs sm:text-sm">Sisa saldo</dt>
              <dd className="font-semibold text-gray-900">{formatRupiah(remainingSaldo)}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleContinue}
            className="w-full mt-6 inline-flex items-center justify-center gap-2 bg-eco-primary hover:bg-eco-hover text-white text-sm font-semibold py-3 rounded-xl transition shadow-sm"
          >
            Lanjut
            <ArrowRight className="w-4 h-4" />
          </button>

          <ul className="mt-5 space-y-2.5 text-[11px] text-gray-500">
            <li className="flex items-start gap-2">
              <Info className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
              <span>Biaya Rp2.500 untuk rekening bank dan Rp1.000 untuk e-wallet, dipotong dari nominal.</span>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
              <span>Setiap pencairan dicek pengurus, lalu disetujui dan ditransfer admin pusat.</span>
            </li>
            <li className="flex items-start gap-2">
              <Clock className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
              <span>Dana masuk paling lambat 1 x 24 jam.</span>
            </li>
          </ul>
        </aside>
      </div>

      {/* Modal Konfirmasi PIN Transaksi */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
            <div className="w-10 h-10 rounded-xl bg-eco-soft text-eco-primary flex items-center justify-center mb-3">
              <Lock className="w-5 h-5" />
            </div>

            <h3 className="text-lg font-bold text-gray-900">Masukkan PIN transaksi</h3>
            <p className="text-xs sm:text-sm text-gray-600 mt-1.5 leading-relaxed">
              Cairkan <strong>{formatRupiah(numericAmount)}</strong> ke{' '}
              <strong>
                {selectedMethod?.type === 'cash'
                  ? `Tunai di ${profile.branchName}`
                  : `${selectedMethod?.maskedNumber} atas nama ${selectedMethod?.ownerName}`}
              </strong>
              . Diterima <strong>{formatRupiah(receivedAmount)}</strong>{' '}
              {adminFee > 0 ? 'setelah biaya admin.' : 'tanpa biaya admin.'}
            </p>

            <form onSubmit={handleConfirmPin} className="mt-5">
              <div className="flex items-center justify-center gap-2.5">
                {pinDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => (pinRefs.current[idx] = el)}
                    type="password"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handlePinChange(idx, e.target.value)}
                    onKeyDown={(e) => handlePinKeyDown(idx, e)}
                    className="w-11 h-12 text-center text-xl font-bold rounded-xl border border-gray-300 focus:outline-none focus:border-eco-primary focus:ring-2 focus:ring-eco-primary/20"
                  />
                ))}
              </div>

              {pinError ? (
                <p className="mt-3 text-center text-xs text-red-600 font-medium">{pinError}</p>
              ) : (
                <p className="mt-3 text-center text-[11px] text-gray-400">
                  Belum punya atau lupa PIN?{' '}
                  <Link to="/nasabah/profil" className="underline hover:text-gray-600">
                    Atur di halaman Profil.
                  </Link>
                </p>
              )}

              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-eco-primary hover:bg-eco-hover disabled:opacity-60 text-white text-xs font-semibold transition"
                >
                  <Check className="w-4 h-4" />
                  {submitting ? 'Memproses...' : 'Konfirmasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </NasabahLayout>
  );
}