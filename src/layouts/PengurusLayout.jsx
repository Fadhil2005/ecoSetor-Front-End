import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Leaf,
  Home,
  Scale,
  Wallet,
  UserPlus,
  History,
  LogOut,
  MapPin,
  Menu,
  X,
  UserCheck,
  ShieldCheck,
  CreditCard,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { usePengurusData } from '../context/PengurusDataContext';

const MENU_ITEMS = [
  { to: '/pengurus', label: 'Beranda', icon: Home, end: true },
  { to: '/pengurus/catat-setoran', label: 'Catat Setoran', icon: Scale },
  { to: '/pengurus/tarik-tunai', label: 'Tarik Tunai', icon: Wallet, badgeKey: 'pendingTarikTunaiCount' },
  { to: '/pengurus/register-nasabah', label: 'Daftarkan Nasabah', icon: UserPlus },
  { to: '/pengurus/verifikasi-rekening', label: 'Verifikasi Rekening', icon: ShieldCheck, badgeKey: 'pendingVerifikasiRekeningCount' },
  { to: '/pengurus/pencairan', label: 'Cek Pencairan', icon: CreditCard, badgeKey: 'pendingPencairanCount' },
  { to: '/pengurus/riwayat', label: 'Riwayat Transaksi', icon: History },
];

function getInitials(name) {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'PG';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export default function PengurusLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const auth = useAuth?.();
  const { data } = usePengurusData();

  const officerName =
    data?.officer?.nama ||
    auth?.user?.nama_lengkap ||
    auth?.user?.name ||
    'Pengurus';
  const branchName = data?.branch?.nama || 'Cabang EcoSetor';
  const todaySummary = data?.todaySummary || {};

  const handleLogout = () => {
    if (auth?.logout) auth.logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-[#F5F7F5] flex text-slate-800 font-sans">
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
        />
      )}

      {/* Sidebar Hijau Tua */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#163C24] text-white flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Logo */}
          <div className="px-5 pt-6 pb-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                <Leaf className="w-5 h-5" />
              </div>
              <div>
                <div className="font-bold text-base leading-tight tracking-tight">EcoSetor</div>
                <div className="text-[11px] text-emerald-200/75">Panel pengurus</div>
              </div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-emerald-200 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Role Badge Card */}
          <div className="mx-4 mb-5 p-3.5 rounded-xl bg-[#1D4B2E] border border-emerald-700/50 space-y-2">
            <div className="text-[11px] text-emerald-200/75">Masuk sebagai</div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#A7E3B8] text-[#11331E] font-bold text-xs">
              <UserCheck className="w-3.5 h-3.5" />
              Pengurus
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-100/90 pt-0.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span className="truncate">{branchName}</span>
            </div>
          </div>

          {/* Navigation */}
          <nav className="px-3 space-y-1">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const badgeCount = item.badgeKey ? Number(todaySummary[item.badgeKey] || 0) : 0;

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#285E3B] text-white shadow-xs'
                        : 'text-emerald-100/80 hover:bg-[#1E4B2E] hover:text-white'
                    }`
                  }
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <Icon className="w-4 h-4 shrink-0 opacity-90" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {badgeCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-300 text-[#11331E] text-[10px] font-bold shrink-0">
                      {badgeCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer User Profile */}
        <div className="p-4 border-t border-emerald-800/60 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#2B6640] text-emerald-100 font-bold text-xs flex items-center justify-center shrink-0">
              {getInitials(officerName)}
            </div>
            <div className="truncate">
              <div className="text-xs font-semibold text-white truncate">{officerName}</div>
              <div className="text-[11px] text-emerald-200/70">Pengurus</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Keluar"
            className="p-2 rounded-lg text-emerald-200/80 hover:text-white hover:bg-[#225434] transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm text-[#163C24]">EcoSetor — Panel Pengurus</span>
          <div className="w-8" />
        </header>

        <main className="flex-1 p-5 md:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}