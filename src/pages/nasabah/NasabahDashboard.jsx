import { useNavigate } from 'react-router-dom';
import { LogOut, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../../components/common/BrandLogo';

export default function NasabahDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="h-16 px-6 bg-white border-b border-gray-200 flex items-center justify-between">
        <BrandLogo variant="dark" />
        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex items-center gap-2 text-sm font-medium text-red-600 hover:bg-red-50 px-3.5 py-2 rounded-lg transition"
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </header>

      <main className="max-w-2xl mx-auto p-6 mt-10">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
          <div className="flex items-center gap-2.5 text-eco-primary mb-2">
            <CheckCircle2 className="w-5 h-5" />
            <span className="text-sm font-semibold">Berhasil Masuk (Portal Nasabah)</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Halo, {user?.name}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Nomor Nasabah: <strong>{user?.nomorNasabah || '-'}</strong> • Cabang: <strong>{user?.branch || '-'}</strong>
          </p>
          <p className="text-xs text-gray-400 mt-4">
            Ini halaman sementara untuk menguji alur Login dan Aktivasi. Nanti diganti dengan desain Figma halaman nasabah.
          </p>
        </div>
      </main>
    </div>
  );
}