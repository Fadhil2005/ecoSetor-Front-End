import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  AtSign,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  KeyRound,
  UserPlus,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { activateAccountRequest } from '../../services/authService';

export default function ActivateAccount() {
  const { token: paramToken } = useParams();
  const [searchParams] = useSearchParams();
  const token = paramToken || searchParams.get('token') || '';
  const username = searchParams.get('username') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 8) {
      setErrorMsg('Password minimal 8 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok. Periksa kembali.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await activateAccountRequest({
        token,
        password,
        confirmPassword,
      });
      setSuccessMsg(res?.message || 'Akun berhasil diaktivasi. Silakan login.');
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return (
      <AuthLayout>
        <div className="p-5 rounded-2xl bg-red-50 border border-red-200 mb-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-red-800">
                Link aktivasi tidak valid
              </h2>
              <p className="text-sm text-red-700 mt-1 leading-relaxed">
                Link aktivasi tidak lengkap atau sudah tidak berlaku. Minta pengurus mengirim ulang link aktivasi saat kamu datang ke cabang.
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-3">
          <Link
            to="/"
            className="flex-1 text-center bg-eco-primary hover:bg-eco-hover text-white text-sm font-semibold py-2.5 rounded-xl transition"
          >
            Lihat Lokasi Cabang
          </Link>
          <Link
            to="/login"
            className="flex-1 text-center border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold py-2.5 rounded-xl transition"
          >
            Ke Halaman Masuk
          </Link>
        </div>
      </AuthLayout>
    );
  }

  if (successMsg) {
    return (
      <AuthLayout>
        <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200 mb-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-emerald-800">
                Aktivasi berhasil
              </h2>
              <p className="text-sm text-emerald-700 mt-1 leading-relaxed">
                {successMsg}
              </p>
            </div>
          </div>
        </div>
        <Link
          to="/login"
          className="w-full inline-flex items-center justify-center gap-2 bg-eco-primary hover:bg-eco-hover text-white font-semibold text-sm py-3 rounded-xl transition shadow-sm"
        >
          <LogIn className="w-4 h-4" />
          Masuk ke Akun
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout>
      <div className="mb-7">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Aktifkan akunmu</h2>
        <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
          Buat password baru untuk mengaktifkan akun EcoSetor milikmu.
        </p>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-300 flex items-center gap-2.5 text-sm text-red-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Username (terkunci dari link pendaftaran) */}
        {username && (
          <div>
            <label
              htmlFor="activation-username"
              className="block text-sm font-medium text-gray-700 mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <AtSign className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="activation-username"
                type="text"
                value={username}
                readOnly
                disabled
                className="w-full pl-10 pr-4 py-2.5 text-sm font-medium rounded-xl border border-gray-200 bg-gray-100 text-gray-600 cursor-not-allowed"
              />
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Username didaftarkan oleh pengurus dan dipakai untuk masuk.
            </p>
          </div>
        )}

        {/* Buat Password */}
        <div>
          <label htmlFor="new-password" className="block text-sm font-medium text-gray-700 mb-1.5">
            Buat password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="new-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              className="w-full pl-10 pr-11 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-eco-primary/20 focus:border-eco-primary transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              aria-label="Tampilkan password"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Ulangi Password */}
        <div>
          <label
            htmlFor="confirm-password"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            Ulangi password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="confirm-password"
              type={showConfirm ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ketik ulang password"
              className="w-full pl-10 pr-11 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-eco-primary/20 focus:border-eco-primary transition"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              aria-label="Tampilkan ulangi password"
            >
              {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-eco-primary hover:bg-eco-hover disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-xl transition shadow-sm"
        >
          <LogIn className="w-4 h-4" />
          {isSubmitting ? 'Mengaktifkan...' : 'Aktifkan Akun'}
        </button>
      </form>

      {/* Info Masa Berlaku Link */}
      <div className="mt-6 p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-2.5 text-xs text-gray-600">
        <p className="flex items-start gap-2.5">
          <KeyRound className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
          <span>Link ini dikirim lewat WhatsApp dan memiliki batas waktu berlaku.</span>
        </p>
        <p className="flex items-start gap-2.5">
          <UserPlus className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
          <span>
            Link kedaluwarsa? Minta pengurus mengirim ulang saat kamu datang ke cabang.
          </span>
        </p>
      </div>
    </AuthLayout>
  );
}