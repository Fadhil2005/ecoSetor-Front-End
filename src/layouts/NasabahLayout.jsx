import { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  Home,
  History,
  Ticket,
  Recycle,
  MapPin,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';
import { useNasabahData } from '../context/NasabahDataContext';
import { getInitial } from '../utils/formatters';

const NAV_ITEMS = [
  { to: '/nasabah', label: 'Beranda', icon: Home, end: true },
  { to: '/nasabah/riwayat', label: 'Riwayat', icon: History },
  { to: '/nasabah/voucher', label: 'Voucher', icon: Ticket },
  { to: '/nasabah/jenis-sampah', label: 'Jenis Sampah', icon: Recycle },
  { to: '/nasabah/lokasi', label: 'Lokasi', icon: MapPin },
  { to: '/nasabah/profil', label: 'Profil', icon: User },
];

export default function NasabahLayout({ children, hideFooter = false, fullHeight = false }) {
  const { user, logout } = useAuth();
  const { data } = useNasabahData();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const displayName = data?.profile?.displayName || user?.name || 'Ibu Sumarni';
  const nomorNasabah = data?.profile?.nomorNasabah || user?.nomorNasabah || 'NSB-0012';

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div
      className={`${
        fullHeight ? 'h-screen overflow-hidden' : 'min-h-screen'
      } flex flex-col bg-[#F7FAF8]`}
    >
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 h-16 bg-white border-b border-gray-200 px-4 sm:px-8 shrink-0">
        <div className="max-w-7xl mx-auto h-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link to="/nasabah" className="shrink-0">
              <BrandLogo variant="dark" />
            </Link>

            <nav className="hidden lg:flex items-center gap-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-medium transition ${
                      isActive
                        ? 'bg-eco-soft text-eco-primary font-semibold'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/80'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/nasabah/profil"
              className="hidden sm:flex items-center gap-2.5 pr-1 hover:opacity-90 transition"
            >
              <div className="w-9 h-9 rounded-full bg-[#F5D98B] text-[#7A5700] font-bold text-sm flex items-center justify-center shrink-0">
                {getInitial(displayName)}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-semibold text-gray-900">{displayName}</p>
                <p className="text-[11px] text-gray-500">{nomorNasabah}</p>
              </div>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
              aria-label="Toggle navigasi"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 space-y-1 z-20">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                  isActive ? 'bg-eco-soft text-eco-primary font-semibold' : 'text-gray-700'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </NavLink>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            <span>Keluar ({displayName})</span>
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className={`flex-1 ${fullHeight ? 'min-h-0 flex flex-col' : ''}`}>
        {children}
      </main>

      {/* Footer */}
      {!hideFooter && (
        <footer className="mt-auto py-4 px-5 sm:px-8 bg-white border-t border-gray-200">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
            <span>© 2026 EcoSetor</span>
            <span>Ada catatan yang tidak cocok? Hubungi pengurus di cabang EcoSetor.</span>
          </div>
        </footer>
      )}
    </div>
  );
}

/** Banner hijau gelap dengan aksen daun dekoratif sesuai desain Figma N1, N4, N5, N7, N8 */
export function NasabahPageBanner({ children, extraBottomPadding = false }) {
  return (
    <section
      className={`relative overflow-hidden bg-eco-dark text-white px-5 sm:px-8 pt-7 ${
        extraBottomPadding ? 'pb-24' : 'pb-10'
      }`}
    >
      {/* Aksen daun halus di kanan atas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-12 w-72 h-72 rounded-full bg-emerald-700/25 blur-sm"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 -bottom-24 w-64 h-64 rounded-tl-[120px] rounded-br-[120px] bg-emerald-600/20 rotate-12"
      />
      <div className="relative max-w-6xl mx-auto">{children}</div>
    </section>
  );
}