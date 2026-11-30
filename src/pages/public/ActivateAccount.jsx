import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  KeyRound,
  UserPlus,
  AlertCircle,
} from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import {
  verifyActivationToken,
  activateAccountRequest,
} from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function ActivateAccount() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { setSession } = useAuth();

  const [tokenState, setTokenState] = useState({ loading: true, data: null });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    verifyActivationToken(token).then((res) => {
      if (!active) return;
      setTokenState({ loading: false, data: res });
    });
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (password.length < 6) {
      setErrorMsg('Password minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok. Periksa kembali.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await activateAccountRequest({ token, password });
      // Auto-login langsung masuk ke halaman nasabah
      setSession(result);
      navigate('/nasabah', { replace: true });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (tokenState.loading) {
    return (
      <AuthLayout>
        <p className="text-sm text-gray-500">Memeriksa tautan aktivasi...</p>
      </AuthLayout>
    );
  }

  // Jika link aktivasi tidak valid / sudah kedaluwarsa (> 3 hari)
  if (!tokenState.data?.valid) {
    return (
      <AuthLayout>
        <div className="p-5 rounded-2xl bg-red-50 border border-red-200 mb-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-base font-bold text-red-800">
                {tokenState.data?.expired
                  ? 'Link aktivasi kedaluwarsa'
                  : 'Link aktivasi tidak valid'}
              </h2>
              <p className="text-sm text-red-700 mt-1 leading-relaxed">
                Tautan dari WhatsApp hanya berlaku 3 hari. Minta pengurus mengirim ulang link aktivasi saat kamu datang ke cabang.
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

  const { shortName, fullName, nomorNasabah, branchName } = tokenState.data;

  return (
    <AuthLayout>
      <div className="mb-7">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Aktifkan akunmu</h2>
        <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
          Halo {shortName}, akunmu sudah didaftarkan pengurus {branchName}. Buat password untuk masuk ke EcoSetor.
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
        {/* Nomor Nasabah (Read-only) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Nomor nasabah
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              readOnly
              value={`${nomorNasabah} (${fullName})`}
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-gray-200 bg-gray-50 text-gray-700 cursor-not-allowed focus:outline-none"
            />
          </div>
        </div>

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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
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
          {isSubmitting ? 'Mengaktifkan...' : 'Aktifkan dan Masuk'}
        </button>
      </form>

      {/* Info Masa Berlaku Link */}
      <div className="mt-6 p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-2.5 text-xs text-gray-600">
        <p className="flex items-start gap-2.5">
          <KeyRound className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
          <span>Link ini dikirim lewat WhatsApp dan berlaku 3 hari.</span>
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