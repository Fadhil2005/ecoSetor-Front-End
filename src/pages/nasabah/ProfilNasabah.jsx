import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Info,
  Plus,
  Landmark,
  Smartphone,
  Clock,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  Check,
  LogOut,
  X,
  User,
  Send,
  Wallet,
} from 'lucide-react';
import NasabahLayout, { NasabahPageBanner } from '../../layouts/NasabahLayout';
import { useNasabahData } from '../../context/NasabahDataContext';
import { useAuth } from '../../context/AuthContext';
import { getInitial } from '../../utils/formatters';
import { submitChangePassword } from '../../services/nasabahService';

const BANK_OPTIONS = ['BRI', 'BCA', 'BNI', 'Mandiri', 'BSI'];
const EWALLET_OPTIONS = ['DANA', 'GoPay', 'OVO', 'ShopeePay'];

export default function ProfilNasabah() {
  const { data, loading, addAccount, createPin, updatePin } = useNasabahData();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Modal Tambah Rekening / E-wallet
  const [showAccountModal, setShowAccountModal] = useState(
    searchParams.get('tambahRekening') === '1'
  );
  const [accType, setAccType] = useState('ewallet'); // 'bank' | 'ewallet'
  const [provider, setProvider] = useState('DANA');
  const [accNumber, setAccNumber] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [accLoading, setAccLoading] = useState(false);
  const [accError, setAccError] = useState('');

  // Modal Buat / Ubah PIN
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinMode, setPinMode] = useState('create'); // 'create' | 'update'
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showPinText, setShowPinText] = useState(false);
  const [pinLoading, setPinLoading] = useState(false);
  const [pinMsg, setPinMsg] = useState({ type: '', text: '' });

  // Form Ubah Password
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPwd, setShowPwd] = useState({ old: false, next: false, confirm: false });
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdFeedback, setPwdFeedback] = useState({ type: '', text: '' });

  if (loading || !data) {
    return (
      <NasabahLayout>
        <div className="max-w-6xl mx-auto px-5 py-16 text-sm text-gray-500">
          Memuat profil nasabah...
        </div>
      </NasabahLayout>
    );
  }

  const { profile, accounts } = data;
  const effectiveOwnerName = ownerName || profile.fullName;

  const openAccountModal = () => {
    setOwnerName(profile.fullName);
    setAccNumber('');
    setAccError('');
    setShowAccountModal(true);
  };

  const closeAccountModal = () => {
    setShowAccountModal(false);
    setAccError('');
    if (searchParams.has('tambahRekening')) {
      searchParams.delete('tambahRekening');
      setSearchParams(searchParams, { replace: true });
    }
  };

  const handleSwitchAccType = (nextType) => {
    setAccType(nextType);
    setProvider(nextType === 'bank' ? BANK_OPTIONS[0] : EWALLET_OPTIONS[0]);
  };

  const handleAddAccountSubmit = async (e) => {
    e.preventDefault();
    const finalOwner = effectiveOwnerName.trim();
    if (!accNumber.trim() || !finalOwner) return;

    setAccLoading(true);
    setAccError('');
    try {
      await addAccount({
        type: accType,
        provider,
        number: accNumber.trim(),
        ownerName: finalOwner,
      });
      closeAccountModal();
    } catch (err) {
      setAccError(err.message || 'Gagal menambahkan rekening.');
    } finally {
      setAccLoading(false);
    }
  };

  const openPinModal = () => {
    setPinMode(profile.hasPin ? 'update' : 'create');
    setOldPin('');
    setNewPin('');
    setConfirmPin('');
    setShowPinText(false);
    setPinMsg({ type: '', text: '' });
    setShowPinModal(true);
  };

  const handleSwitchPinMode = (mode) => {
    setPinMode(mode);
    setOldPin('');
    setNewPin('');
    setConfirmPin('');
    setPinMsg({ type: '', text: '' });
  };

  const handleSavePin = async (e) => {
    e.preventDefault();
    setPinMsg({ type: '', text: '' });

    if (pinMode === 'update' && !/^\d{6}$/.test(oldPin)) {
      setPinMsg({ type: 'error', text: 'PIN lama harus tepat 6 angka.' });
      return;
    }
    if (!/^\d{6}$/.test(newPin)) {
      setPinMsg({ type: 'error', text: 'PIN baru harus tepat 6 angka.' });
      return;
    }
    if (newPin !== confirmPin) {
      setPinMsg({ type: 'error', text: 'Konfirmasi PIN tidak cocok.' });
      return;
    }

    setPinLoading(true);
    try {
      const res =
        pinMode === 'create'
          ? await createPin({ pin: newPin, confirmPin })
          : await updatePin({ oldPin, newPin, confirmPin });

      setPinMsg({
        type: 'success',
        text:
          res?.message ||
          (pinMode === 'create'
            ? 'PIN transaksi berhasil dibuat.'
            : 'PIN transaksi berhasil diubah.'),
      });
      setOldPin('');
      setNewPin('');
      setConfirmPin('');
      setTimeout(() => {
        setShowPinModal(false);
        setPinMsg({ type: '', text: '' });
      }, 1000);
    } catch (err) {
      setPinMsg({
        type: 'error',
        text: err.message || 'Gagal menyimpan PIN transaksi.',
      });
    } finally {
      setPinLoading(false);
    }
  };

  const handleSavePassword = async (e) => {
    e.preventDefault();
    setPwdFeedback({ type: '', text: '' });

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPwdFeedback({ type: 'error', text: 'Lengkapi semua kolom password.' });
      return;
    }
    if (newPassword.length < 8) {
      setPwdFeedback({ type: 'error', text: 'Password baru minimal 8 karakter.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwdFeedback({ type: 'error', text: 'Konfirmasi password baru tidak cocok.' });
      return;
    }
    if (oldPassword === newPassword) {
      setPwdFeedback({
        type: 'error',
        text: 'Password baru harus berbeda dari password lama.',
      });
      return;
    }

    setPwdLoading(true);
    try {
      const res = await submitChangePassword({
        oldPassword,
        newPassword,
        confirmPassword,
      });
      setPwdFeedback({
        type: 'success',
        text: res?.message || 'Password berhasil diubah.',
      });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwdFeedback({
        type: 'error',
        text: err.message || 'Gagal mengubah password.',
      });
    } finally {
      setPwdLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  const profileRows = [
    ['Nama lengkap', profile.fullName],
    ['Nomor nasabah', profile.nomorNasabah],
    ['Alamat', profile.address],
    ['Nomor HP', profile.phone],
    ['Username', profile.username],
    ['Cabang', profile.branchName],
    ['Status akun', profile.status],
    ['Bergabung sejak', profile.joinedAt],
  ];

  return (
    <NasabahLayout>
      {/* Hero Banner */}
      <NasabahPageBanner>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#F5D98B] text-[#7A5700] font-bold text-xl flex items-center justify-center shrink-0">
            {getInitial(profile.displayName)}
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">{profile.displayName}</h1>
            <div className="flex flex-wrap items-center gap-2.5 mt-1.5">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/95 text-eco-primary text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {profile.status}
              </span>
              <span className="text-xs sm:text-sm text-emerald-100/80">
                Nasabah {profile.branchName}
              </span>
            </div>
          </div>
        </div>
      </NasabahPageBanner>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri (2/3) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Data Diri */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 text-base">Data diri</h2>
            <p className="text-xs text-gray-500 mt-1 mb-5">
              Diubah oleh pengurus cabang. Dipakai untuk mencocokkan nama rekening.
            </p>

            <dl className="divide-y divide-gray-100 text-sm">
              {profileRows.map(([label, value]) => (
                <div
                  key={label}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <dt className="text-gray-500 text-xs sm:text-sm">{label}</dt>
                  <dd className="font-semibold text-gray-900 text-xs sm:text-sm text-right">
                    {label === 'Status akun' ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-eco-soft text-eco-primary text-xs font-semibold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {value}
                      </span>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            <p className="mt-4 pt-3 border-t border-gray-100 text-xs text-gray-500 flex items-center gap-2">
              <Info className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Ada data yang salah? Sampaikan ke pengurus saat jadwal penimbangan.</span>
            </p>
          </div>

          {/* Rekening dan E-wallet */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3 mb-5">
              <div>
                <h2 className="font-bold text-gray-900 text-base">Rekening dan e-wallet</h2>
                <p className="text-xs text-gray-500 mt-1">
                  Tujuan pencairan saldo. Nama pemilik harus sama dengan nama di akunmu.
                </p>
              </div>
              <button
                type="button"
                onClick={openAccountModal}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 transition shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah
              </button>
            </div>

            {accounts.length === 0 ? (
              <p className="text-xs text-gray-500 py-4 text-center border border-dashed border-gray-200 rounded-xl">
                Belum ada rekening atau e-wallet terdaftar. Klik <strong>Tambah</strong> untuk mengajukan.
              </p>
            ) : (
              <div className="space-y-3">
                {accounts.map((acc) => {
                  const isVerified = acc.status === 'verified';
                  return (
                    <div
                      key={acc.id}
                      className="p-4 rounded-xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3.5">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            isVerified
                              ? 'bg-eco-soft text-eco-primary'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {acc.type === 'bank' ? (
                            <Landmark className="w-5 h-5" />
                          ) : (
                            <Smartphone className="w-5 h-5" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{acc.maskedNumber}</p>
                          <p className="text-xs text-gray-500 mt-0.5">{acc.subtitleProfile}</p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 self-start sm:self-center px-2.5 py-1 rounded-full text-xs font-semibold shrink-0 ${
                          isVerified
                            ? 'bg-eco-soft text-eco-primary'
                            : acc.status === 'rejected'
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-amber-50 text-amber-800 border border-amber-200/80'
                        }`}
                      >
                        {isVerified ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {acc.statusLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <p className="mt-4 text-xs text-gray-500 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-gray-400 shrink-0" />
              <span>
                Rekening baru diverifikasi pengurus cabang dan bisa dipakai paling cepat 24 jam setelah diajukan.
              </span>
            </p>
          </div>
        </div>

        {/* Kolom Kanan (1/3) */}
        <div className="space-y-6">
          {/* PIN Transaksi */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 text-base">PIN transaksi</h2>
            <p className="text-xs text-gray-500 mt-1.5 leading-relaxed">
              6 angka untuk mengonfirmasi pencairan saldo. Buat PIN terlebih dahulu sebelum mengajukan pencairan.
            </p>
            <button
              type="button"
              onClick={openPinModal}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-800 transition"
            >
              <Lock className="w-4 h-4 text-gray-500" />
              Atur / Ubah PIN
            </button>
          </div>

          {/* Ubah Password */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 text-base mb-4">Ubah password</h2>

            {pwdFeedback.text && (
              <div
                className={`mb-4 p-3 rounded-xl text-xs font-medium ${
                  pwdFeedback.type === 'success'
                    ? 'bg-eco-soft text-eco-primary'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                {pwdFeedback.text}
              </div>
            )}

            <form onSubmit={handleSavePassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Password lama
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPwd.old ? 'text' : 'password'}
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="Masukkan password lama"
                    className="w-full pl-9 pr-10 py-2 text-xs sm:text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-eco-primary/20 focus:border-eco-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((p) => ({ ...p, old: !p.old }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPwd.old ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Password baru
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPwd.next ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Masukkan password baru"
                    className="w-full pl-9 pr-10 py-2 text-xs sm:text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-eco-primary/20 focus:border-eco-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((p) => ({ ...p, next: !p.next }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPwd.next ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <p className="text-[11px] text-gray-400 mt-1">Minimal 8 karakter.</p>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Ulangi password baru
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPwd.confirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ketik ulang password baru"
                    className="w-full pl-9 pr-10 py-2 text-xs sm:text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-eco-primary/20 focus:border-eco-primary"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((p) => ({ ...p, confirm: !p.confirm }))}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPwd.confirm ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={pwdLoading}
                className="w-full inline-flex items-center justify-center gap-2 bg-eco-primary hover:bg-eco-hover disabled:opacity-60 text-white text-xs sm:text-sm font-semibold py-2.5 rounded-xl transition"
              >
                <Check className="w-4 h-4" />
                {pwdLoading ? 'Menyimpan...' : 'Simpan Password'}
              </button>
            </form>
          </div>

          {/* Keluar dari akun */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-gray-900 text-sm">Keluar dari akun</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Keluar setelah selesai memakai HP atau komputer bersama.
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700 shrink-0 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </div>

      {/* Modal Tambah Rekening atau E-wallet */}
      {showAccountModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 relative">
            <button
              type="button"
              onClick={closeAccountModal}
              className="absolute right-4 top-4 p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
              aria-label="Tutup modal"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-10 h-10 rounded-xl bg-eco-soft text-eco-primary flex items-center justify-center mb-3">
              <Wallet className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-900">Tambah rekening atau e-wallet</h3>
            <p className="text-xs text-gray-500 mt-1 mb-4">
              Pilih tujuan pencairan, lalu ajukan verifikasi ke pengurus cabang.
            </p>

            {accError && (
              <p className="mb-3 p-2.5 rounded-xl bg-red-50 text-red-700 text-xs font-medium">
                {accError}
              </p>
            )}

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl border border-gray-200 bg-gray-50/70 mb-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => handleSwitchAccType('bank')}
                className={`py-2 rounded-lg transition ${
                  accType === 'bank'
                    ? 'bg-eco-soft text-eco-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Rekening bank
              </button>
              <button
                type="button"
                onClick={() => handleSwitchAccType('ewallet')}
                className={`py-2 rounded-lg transition ${
                  accType === 'ewallet'
                    ? 'bg-eco-soft text-eco-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                E-wallet
              </button>
            </div>

            <form onSubmit={handleAddAccountSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {accType === 'bank' ? 'Nama bank' : 'Nama e-wallet'}
                </label>
                <select
                  value={provider}
                  onChange={(e) => setProvider(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-eco-primary/20 focus:border-eco-primary"
                >
                  {(accType === 'bank' ? BANK_OPTIONS : EWALLET_OPTIONS).map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {accType === 'bank' ? 'Nomor rekening' : 'Nomor e-wallet'}
                </label>
                <input
                  type="text"
                  required
                  value={accNumber}
                  onChange={(e) => setAccNumber(e.target.value)}
                  placeholder={accType === 'bank' ? 'Contoh: 002101004821' : '0812-3456-7890'}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-eco-primary/20 focus:border-eco-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Nama pemilik
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={effectiveOwnerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-eco-primary focus:outline-none focus:ring-2 focus:ring-eco-primary/20"
                  />
                </div>
                <p className="text-[11px] text-gray-500 mt-1">
                  Harus sama dengan nama di akun EcoSetor: {profile.fullName}.
                </p>
              </div>

              <p className="text-[11px] text-gray-500 flex items-start gap-2 pt-1">
                <ShieldCheck className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                <span>
                  Bisa dipakai setelah diverifikasi pengurus cabang, paling cepat 24 jam setelah diajukan.
                </span>
              </p>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeAccountModal}
                  className="px-4 py-2.5 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-semibold text-gray-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={accLoading}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-eco-primary hover:bg-eco-hover disabled:opacity-60 text-white text-xs font-semibold transition"
                >
                  <Send className="w-3.5 h-3.5" />
                  {accLoading ? 'Mengajukan...' : 'Ajukan Verifikasi'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Buat / Ubah PIN */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6 relative">
            <button
              type="button"
              onClick={() => setShowPinModal(false)}
              className="absolute right-4 top-4 p-1.5 text-gray-400 hover:text-gray-600 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-base font-bold text-gray-900">PIN transaksi</h3>
            <p className="text-xs text-gray-500 mt-1 mb-4">
              Pilih <strong>Buat PIN baru</strong> jika belum pernah membuat PIN, atau <strong>Ubah PIN</strong> jika sudah punya.
            </p>

            {/* Switcher Buat PIN vs Ubah PIN */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl border border-gray-200 bg-gray-50/70 mb-4 text-xs font-semibold">
              <button
                type="button"
                onClick={() => handleSwitchPinMode('create')}
                className={`py-2 rounded-lg transition ${
                  pinMode === 'create'
                    ? 'bg-eco-soft text-eco-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Buat PIN baru
              </button>
              <button
                type="button"
                onClick={() => handleSwitchPinMode('update')}
                className={`py-2 rounded-lg transition ${
                  pinMode === 'update'
                    ? 'bg-eco-soft text-eco-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Ubah PIN
              </button>
            </div>

            {pinMsg.text && (
              <p
                className={`mb-3 p-2.5 rounded-xl text-xs font-medium ${
                  pinMsg.type === 'success'
                    ? 'bg-eco-soft text-eco-primary'
                    : 'bg-red-50 text-red-700'
                }`}
              >
                {pinMsg.text}
              </p>
            )}

            <form onSubmit={handleSavePin} className="space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowPinText((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-500 hover:text-gray-800"
                >
                  {showPinText ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showPinText ? 'Sembunyikan angka' : 'Tampilkan angka'}
                </button>
              </div>

              {pinMode === 'update' && (
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    PIN lama (6 angka)
                  </label>
                  <input
                    type={showPinText ? 'text' : 'password'}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="••••••"
                    maxLength={6}
                    value={oldPin}
                    onChange={(e) => setOldPin(e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3.5 py-2 text-sm font-mono tracking-[0.35em] text-center rounded-xl border border-gray-200 focus:outline-none focus:border-eco-primary"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  {pinMode === 'create' ? 'PIN transaksi (6 angka)' : 'PIN baru (6 angka)'}
                </label>
                <input
                  type={showPinText ? 'text' : 'password'}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="••••••"
                  maxLength={6}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-2 text-sm font-mono tracking-[0.35em] text-center rounded-xl border border-gray-200 focus:outline-none focus:border-eco-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Konfirmasi PIN (6 angka)
                </label>
                <input
                  type={showPinText ? 'text' : 'password'}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="••••••"
                  maxLength={6}
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full px-3.5 py-2 text-sm font-mono tracking-[0.35em] text-center rounded-xl border border-gray-200 focus:outline-none focus:border-eco-primary"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPinModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-semibold text-gray-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={pinLoading}
                  className="px-4 py-2 rounded-xl bg-eco-primary hover:bg-eco-hover disabled:opacity-60 text-white text-xs font-semibold"
                >
                  {pinLoading ? 'Menyimpan...' : 'Simpan PIN'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </NasabahLayout>
  );
}