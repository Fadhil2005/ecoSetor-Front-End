import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Users,
  UserCog,
  Tag,
  Ticket,
  Wallet,
  MapPin,
  FileText,
  LogOut,
  Menu,
  X,
  Leaf,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/admin-pusat', label: 'Ringkasan', icon: LayoutGrid, end: true },
  { to: '/admin-pusat/nasabah', label: 'Data Nasabah', icon: Users },
  { to: '/admin-pusat/akun', label: 'Akun dan Akses', icon: UserCog },
  { to: '/admin-pusat/harga', label: 'Harga dan Klasifikasi', icon: Tag },
  { to: '/admin-pusat/voucher', label: 'Voucher', icon: Ticket },
  { to: '/admin-pusat/pencairan', label: 'Pencairan Saldo', icon: Wallet },
  { to: '/admin-pusat/cabang', label: 'Cabang', icon: MapPin },
  { to: '/admin-pusat/laporan', label: 'Laporan', icon: FileText },
];

function getInitials(name) {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'AP';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export default function AdminPusatLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const auth = useAuth?.();

  const adminName =
    auth?.user?.nama_lengkap || auth?.user?.name || 'Admin Pusat';

  const handleLogout = () => {
    if (auth?.logout) auth.logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#123721] text-white select-none">
      {/* Brand Header */}
      <div className="px-5 pt-6 pb-4 flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-[#245937] flex items-center justify-center border border-emerald-400/20">
          <Leaf className="w-5 h-5 text-emerald-300" />
        </div>
        <div>
          <div className="font-bold text-base tracking-tight leading-tight">EcoSetor</div>
          <div className="text-[11px] text-emerald-200/70">Panel admin pusat</div>
        </div>
      </div>

      {/* Role Card */}
      <div className="mx-4 mb-5 p-3 rounded-xl bg-[#18442A] border border-white/10">
        <div className="text-[11px] text-emerald-200/75 mb-1.5">Masuk sebagai</div>
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5C542] text-[#1A2E1F] text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-[#123721]" />
          Admin pusat
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-100/80">
          <MapPin className="w-3.5 h-3.5 text-emerald-300" />
          <span>Semua cabang</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#215A36] text-white shadow-sm'
                    : 'text-emerald-100/75 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom User Profile */}
      <div className="p-4 mt-auto border-t border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[#245937] text-emerald-200 text-xs font-bold flex items-center justify-center shrink-0">
            {getInitials(adminName)}
          </div>
          <div className="truncate">
            <div className="text-xs font-semibold text-white truncate">{adminName}</div>
            <div className="text-[11px] text-emerald-200/70">Admin pusat</div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          title="Keluar"
          className="p-2 rounded-lg text-emerald-200/75 hover:text-white hover:bg-white/10 transition-colors"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F7F5] text-slate-800 flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 fixed inset-y-0 left-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setSidebarOpen(false)}
          />
          <div className="relative w-64 max-w-xs h-full z-10">
            <SidebarContent />
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-3 p-1.5 text-white/80 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-60 flex flex-col min-w-0">
        {/* Mobile Topbar */}
        <header className="lg:hidden bg-[#123721] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2.5">
            <Leaf className="w-5 h-5 text-emerald-300" />
            <span className="font-bold text-sm">EcoSetor — Admin Pusat</span>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-1.5 rounded-lg hover:bg-white/10"
          >
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 p-5 md:p-8 max-w-[1360px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}