import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  KeyRound,
  UserPlus,
  MapPin,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import AuthLayout from '../../layouts/AuthLayout';
import { loginRequest } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const navigate = useNavigate();
  const { setSession } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim() || !password) {
      setErrorMsg('Username atau password salah. Periksa lagi, lalu coba masuk.');
      return;
    }

    setIsLoading(true);
    try {
      const result = await loginRequest({ username, password });
      setSession(result);

      // Redirect sesuai role akun (3 aktor)
      if (result.user.role === 'admin_pusat') {
        navigate('/admin-pusat', { replace: true });
      } else if (result.user.role === 'pengurus') {
        navigate('/pengurus', { replace: true });
      } else {
        navigate('/nasabah', { replace: true });
      }
    } catch (err) {
      setErrorMsg(err.message);
      setPassword('');
    } finally {
      setIsLoading(false);
    }
  };

  const hasError = Boolean(errorMsg);

  return (
    <AuthLayout>
      <div className="mb-7">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">Masuk ke akunmu</h2>
        <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
          Untuk nasabah, pengurus, dan admin. Menu yang tampil menyesuaikan jenis akunmu.
        </p>
      </div>

      {/* State U1 Login Gagal */}
      {hasError && (
        <div
          role="alert"
          className="mb-5 p-4 rounded-xl bg-red-50 border border-red-300 flex items-start gap-3"
        >
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-red-700">Login gagal</p>
            <p className="text-red-600 mt-0.5 leading-relaxed">{errorMsg}</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Username */}
        <div>
          <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1.5">
            Username
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Contoh: sumarni"
              autoComplete="username"
              className={`w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 transition ${
                hasError
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-gray-200 focus:border-eco-primary focus:ring-eco-primary/20'
              }`}
            />
          </div>
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1.5">
            Password
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              autoComplete="current-password"
              className={`w-full pl-10 pr-11 py-2.5 text-sm rounded-xl border focus:outline-none focus:ring-2 transition ${
                hasError
                  ? 'border-red-400 focus:border-red-500 focus:ring-red-200'
                  : 'border-gray-200 focus:border-eco-primary focus:ring-eco-primary/20'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              aria-label="Tampilkan atau sembunyikan password"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {hasError && (
            <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5" />
              Masukkan password lagi.
            </p>
          )}
        </div>

        {/* Tombol Masuk */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 inline-flex items-center justify-center gap-2 bg-eco-primary hover:bg-eco-hover disabled:opacity-60 text-white font-semibold text-sm py-3 rounded-xl transition shadow-sm"
        >
          <LogIn className="w-4 h-4" />
          {isLoading ? 'Memproses...' : 'Masuk'}
        </button>
      </form>

      {/* Kotak Informasi Bantuan */}
      <div className="mt-6 p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-2.5 text-xs text-gray-600">
        <p className="flex items-start gap-2.5">
          <KeyRound className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
          <span>Lupa password? Hubungi pengurus di cabangmu.</span>
        </p>
        <p className="flex items-start gap-2.5">
          <UserPlus className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
          <span>Belum punya akun? Datang ke cabang EcoSetor terdekat saat jadwal buka.</span>
        </p>
      </div>

      {/* Kartu Cari Cabang Terdekat */}
      <Link
        to="/"
        className="mt-4 p-4 rounded-xl border border-gray-200 hover:border-eco-primary/50 hover:bg-eco-soft/20 flex items-center justify-between gap-3 transition group"
      >
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-eco-soft text-eco-primary flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-900">Cari cabang terdekat</p>
            <p className="text-xs text-gray-500">
              Lihat lokasi, jadwal buka, dan jarak dari tempatmu
            </p>
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-eco-primary group-hover:translate-x-0.5 transition shrink-0" />
      </Link>
    </AuthLayout>
  );
}