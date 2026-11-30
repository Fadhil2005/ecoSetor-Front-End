import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, Ticket, MapPin, Recycle } from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';

const HIGHLIGHTS = [
  { icon: Wallet, text: 'Saldo terbaru dan pencairan ke rekening' },
  { icon: Ticket, text: 'Nota digital dan bonus voucher' },
  { icon: MapPin, text: 'Lokasi dan jadwal semua cabang' },
];

export default function AuthLayout({ children }) {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      {/* Panel Kiri - Hijau Gelap */}
      <aside className="hidden lg:flex flex-col justify-between bg-eco-dark text-white px-14 py-10">
        <div>
          <Link to="/">
            <BrandLogo variant="light" />
          </Link>
        </div>

        <div className="max-w-md my-auto py-8">
          <div className="mb-8">
            {!imgError ? (
              <img
                src="/images/auth-illustration.png"
                alt="Ilustrasi EcoSetor"
                className="w-56 h-56 object-contain"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-44 h-44 rounded-full bg-white/10 border border-white/10 flex flex-col items-center justify-center text-center p-4">
                <Recycle className="w-14 h-14 text-amber-300 mb-2" />
                <span className="text-[11px] text-emerald-200/80">
                  Taruh auth-illustration.png di public/images/
                </span>
              </div>
            )}
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight mb-4">
            Sampah terpilah jadi saldo tabungan
          </h1>
          <p className="text-emerald-100/80 text-sm leading-relaxed mb-8">
            Cek saldo, nota, voucher, dan harga sampah. Cairkan saldo ke rekening atau e-wallet.
          </p>

          <ul className="space-y-3.5">
            {HIGHLIGHTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3.5 text-sm text-emerald-50/90">
                <span className="w-9 h-9 rounded-lg bg-emerald-800/70 border border-emerald-700/50 flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-amber-300" />
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-emerald-200/60">© 2026 EcoSetor</p>
      </aside>

      {/* Panel Kanan - Form */}
      <main className="flex flex-col justify-center bg-white px-6 py-10 sm:px-12">
        <div className="lg:hidden mb-8">
          <Link to="/">
            <BrandLogo variant="dark" />
          </Link>
        </div>
        <div className="w-full max-w-md mx-auto">{children}</div>
      </main>
    </div>
  );
}