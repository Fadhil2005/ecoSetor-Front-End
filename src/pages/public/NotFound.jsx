import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, LogIn, Signpost } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';

export default function NotFound() {
  const [imgError, setImgError] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7FAF8]">
      {/* Header */}
      <header className="h-16 px-6 sm:px-10 bg-white border-b border-gray-200 flex items-center">
        <Link to="/">
          <BrandLogo variant="dark" />
        </Link>
      </header>

      {/* Konten Tengah */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="mb-6">
          {!imgError ? (
            <img
              src="/images/error-404.png"
              alt="Halaman tidak ditemukan"
              className="w-40 h-40 object-contain mx-auto"
              onError={() => setImgError(true)}
            />
          ) : (
            <div className="w-36 h-36 rounded-full bg-white shadow-sm border border-gray-100 flex flex-col items-center justify-center mx-auto">
              <Signpost className="w-14 h-14 text-eco-primary mb-1" />
              <span className="text-[10px] text-gray-400 px-3">
                error-404.png
              </span>
            </div>
          )}
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
          Halaman tidak ditemukan
        </h1>
        <p className="text-sm text-gray-500 mt-2 max-w-md leading-relaxed">
          Alamat yang kamu buka tidak tersedia. Mungkin tautannya salah atau halamannya sudah dipindah.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-eco-primary hover:bg-eco-hover text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition shadow-sm"
          >
            <Home className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-sm font-semibold px-5 py-2.5 rounded-xl transition"
          >
            <LogIn className="w-4 h-4" />
            Masuk Lagi
          </Link>
        </div>

        <p className="mt-5 text-xs text-gray-400">Kode galat 404</p>
      </main>

      {/* Footer */}
      <footer className="py-4 px-6 sm:px-10 bg-white border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
        <span>© 2026 EcoSetor</span>
        <span>Ada catatan yang tidak cocok? Hubungi pengurus di cabang EcoSetor.</span>
      </footer>
    </div>
  );
}