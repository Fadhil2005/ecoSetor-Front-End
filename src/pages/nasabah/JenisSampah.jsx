import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Calendar,
  Check,
  ChevronRight,
  Ticket,
  Recycle,
  FileText,
  Box,
  Wine,
  Calculator,
} from 'lucide-react';
import NasabahLayout, { NasabahPageBanner } from '../../layouts/NasabahLayout';
import { useNasabahData } from '../../context/NasabahDataContext';
import { formatRupiah } from '../../utils/formatters';

function CategoryIcon({ category, className = 'w-4 h-4' }) {
  if (category === 'Plastik') return <Recycle className={className} />;
  if (category === 'Kertas') return <FileText className={className} />;
  if (category === 'Logam') return <Box className={className} />;
  return <Wine className={className} />;
}

export default function JenisSampah() {
  const { data, loading } = useNasabahData();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');

  const filteredItems = useMemo(() => {
    if (!data) return [];
    return data.wasteItems.filter((item) => {
      const matchCat = activeCategory === 'Semua' || item.category === activeCategory;
      const matchQuery =
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [data, search, activeCategory]);

  if (loading || !data) {
    return (
      <NasabahLayout>
        <div className="max-w-6xl mx-auto px-5 py-16 text-sm text-gray-500">
          Memuat daftar jenis sampah...
        </div>
      </NasabahLayout>
    );
  }

  const categories = data.wasteCategories;
  const counts = categories.reduce((acc, c) => {
    acc[c.name] = data.wasteItems.filter((w) => w.category === c.name).length;
    return acc;
  }, {});

  return (
    <NasabahLayout>
      <NasabahPageBanner>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Jenis dan harga sampah</h1>
            <p className="text-sm text-emerald-100/80 mt-1">
              Klasifikasi sampah yang diterima EcoSetor, syaratnya, dan harga per kilogram.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-medium text-emerald-50">
            <Calendar className="w-3.5 h-3.5 text-amber-300" />
            <span>Berlaku sejak 1 Sep 2026</span>
          </div>
        </div>
      </NasabahPageBanner>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 space-y-6">
        {/* Search + Filter Kategori */}
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari jenis sampah, misalnya kardus"
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-eco-primary/20 focus:border-eco-primary"
            />
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 bg-white border border-gray-200 rounded-xl p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setActiveCategory('Semua')}
              className={`px-3 py-1.5 rounded-lg transition ${
                activeCategory === 'Semua'
                  ? 'bg-eco-soft text-eco-primary font-semibold'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Semua ({data.wasteItems.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => setActiveCategory(cat.name)}
                className={`px-3 py-1.5 rounded-lg transition ${
                  activeCategory === cat.name
                    ? 'bg-eco-soft text-eco-primary font-semibold'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {cat.name} ({counts[cat.name] || 0})
              </button>
            ))}
          </div>
        </div>

        {/* Banner Informasi Rumus Nilai Setoran */}
        <div className="p-4 rounded-2xl bg-[#FEF6DF] border border-amber-200/80 flex items-start gap-3">
          <span className="w-7 h-7 rounded-lg bg-amber-200/70 text-amber-900 flex items-center justify-center shrink-0 mt-0.5">
            <Calculator className="w-4 h-4" />
          </span>
          <p className="text-xs sm:text-sm text-amber-950/90 leading-relaxed">
            <strong className="font-semibold">Nilai setoran:</strong> berat kali harga per kg,
            ditambah bonus voucher kalau memenuhi syarat. Contoh: 2,5 kg botol PET bening kali
            Rp3.500 sama dengan Rp8.750.
          </p>
        </div>

        {/* Grup per Kategori */}
        <div className="space-y-8">
          {categories.map((cat) => {
            const groupItems = filteredItems.filter((i) => i.category === cat.name);
            if (groupItems.length === 0) return null;

            return (
              <section key={cat.name} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-xl ${cat.accentBg} ${cat.accentText} flex items-center justify-center`}
                    >
                      <CategoryIcon category={cat.name} className="w-4 h-4" />
                    </div>
                    <div>
                      <h2 className="font-bold text-gray-900 text-base">{cat.name}</h2>
                      <p className="text-xs text-gray-500">{cat.description}</p>
                    </div>
                  </div>

                  {cat.voucherNotice && (
                    <Link
                      to="/nasabah/voucher"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-eco-soft text-eco-primary text-[11px] font-semibold hover:bg-emerald-100 transition"
                    >
                      <Ticket className="w-3.5 h-3.5" />
                      {cat.voucherNotice}
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {groupItems.map((item) => (
                    <Link
                      key={item.slug}
                      to={`/nasabah/jenis-sampah/${item.slug}`}
                      className="bg-white rounded-2xl border border-gray-200/80 hover:border-eco-primary/60 p-5 shadow-sm transition group flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-3">
                          <div
                            className={`w-9 h-9 rounded-xl ${cat.accentBg} ${cat.accentText} flex items-center justify-center`}
                          >
                            <CategoryIcon category={cat.name} className="w-4 h-4" />
                          </div>
                          <div className="text-right">
                            <span className="text-lg font-extrabold text-gray-900">
                              {formatRupiah(item.pricePerKg)}
                            </span>
                            <span className="text-xs text-gray-400 ml-1">per kg</span>
                          </div>
                        </div>

                        <h3 className="font-bold text-gray-900 text-sm">{item.name}</h3>

                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 text-[11px] font-medium"
                            >
                              <Check className="w-3 h-3 text-eco-primary" />
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-gray-100 inline-flex items-center gap-1 text-xs font-semibold text-eco-primary group-hover:gap-1.5 transition-all">
                        Lihat syarat lengkap
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          })}

          {filteredItems.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-sm text-gray-500">
              Jenis sampah tidak ditemukan. Coba kata kunci lain.
            </div>
          )}
        </div>
      </div>
    </NasabahLayout>
  );
}