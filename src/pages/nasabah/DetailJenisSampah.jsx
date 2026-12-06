import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  Tag,
  CheckCircle2,
  XCircle,
  Info,
  Recycle,
  Ticket,
  FileText,
  Box,
  Wine,
} from 'lucide-react';
import NasabahLayout, { NasabahPageBanner } from '../../layouts/NasabahLayout';
import { useNasabahData } from '../../context/NasabahDataContext';
import { formatRupiah, formatKg } from '../../utils/formatters';

export default function DetailJenisSampah() {
  const { slug } = useParams();
  const { data, loading } = useNasabahData();
  const [imgErr, setImgErr] = useState(false);

  if (loading || !data) {
    return (
      <NasabahLayout>
        <div className="max-w-6xl mx-auto px-5 py-16 text-sm text-gray-500">
          Memuat detail jenis sampah...
        </div>
      </NasabahLayout>
    );
  }

  const item =
    data.wasteItems.find((w) => w.slug === slug) || data.wasteItems[0];

  const matchingVoucher =
    data.vouchers.mine.find((v) => v.category === item.category) ||
    data.vouchers.claimable.find((v) => v.category === item.category);
  const isVoucherClaimed = data.vouchers.mine.some(
    (v) => v.id === matchingVoucher?.id
  );

  const CatIcon =
    item.category === 'Plastik'
      ? Recycle
      : item.category === 'Kertas'
      ? FileText
      : item.category === 'Logam'
      ? Box
      : Wine;

  return (
    <NasabahLayout>
      <NasabahPageBanner>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <nav className="flex items-center gap-1.5 text-xs text-emerald-200/80 mb-2">
              <Link to="/nasabah/jenis-sampah" className="hover:text-white transition">
                Jenis sampah
              </Link>
              <ChevronRight className="w-3.5 h-3.5" />
              <span className="text-white font-medium">{item.name}</span>
            </nav>
            <h1 className="text-2xl sm:text-3xl font-bold">{item.name}</h1>
            <p className="text-sm text-emerald-100/80 mt-1">{item.subtitle}</p>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-emerald-50">
            <Tag className="w-3.5 h-3.5 text-amber-300" />
            <span>{formatRupiah(item.pricePerKg)} per kg</span>
          </div>
        </div>
      </NasabahPageBanner>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri */}
        <div className="lg:col-span-2 space-y-6">
          {/* Syarat diterima */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 text-base">Syarat diterima</h2>
            <p className="text-xs text-gray-500 mt-1 mb-5">
              Sampah yang tidak memenuhi syarat dipisahkan pengurus saat menimbang.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Diterima */}
              <div className="rounded-2xl bg-[#EBF6EE] p-4 space-y-3">
                <p className="text-xs font-bold text-eco-primary">Diterima</p>
                <ul className="space-y-2.5 text-xs text-gray-800">
                  {item.accepted.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-eco-primary shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Tidak diterima */}
              <div className="rounded-2xl bg-[#FDF0EE] p-4 space-y-3">
                <p className="text-xs font-bold text-red-700">Tidak diterima</p>
                <ul className="space-y-2.5 text-xs text-gray-800">
                  {item.rejected.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {item.extraNote && (
              <p className="mt-4 text-xs text-gray-500 flex items-center gap-2">
                <Info className="w-4 h-4 text-gray-400 shrink-0" />
                <span>{item.extraNote}</span>
              </p>
            )}
          </div>

          {/* Cara menyiapkan */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 text-base mb-5">Cara menyiapkan</h2>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <ol className="space-y-4 flex-1">
                {item.prepSteps.map((step, idx) => (
                  <li key={step} className="flex items-start gap-3 text-sm text-gray-700">
                    <span className="w-6 h-6 rounded-full bg-eco-soft text-eco-primary font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>

              <div className="shrink-0 flex justify-center">
                {!imgErr ? (
                  <img
                    src="/images/waste-prep-bottle.png"
                    alt="Ilustrasi cara menyiapkan sampah"
                    className="w-28 h-28 object-contain"
                    onError={() => setImgErr(true)}
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-eco-soft text-eco-primary flex items-center justify-center">
                    <CatIcon className="w-10 h-10" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Kolom Kanan */}
        <div className="space-y-5">
          {/* Kartu Harga per kg */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm">
            <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
              <div className="w-10 h-10 rounded-xl bg-eco-soft text-eco-primary flex items-center justify-center shrink-0">
                <CatIcon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-gray-500">Harga per kg</p>
                <p className="text-2xl font-extrabold text-gray-900">
                  {formatRupiah(item.pricePerKg)}
                </p>
              </div>
            </div>

            <dl className="mt-4 space-y-3 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-gray-500">Kategori</dt>
                <dd className="font-semibold text-gray-900">{item.category}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-gray-500">Klasifikasi</dt>
                <dd className="font-semibold text-gray-900">{item.classification}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-gray-500">Berlaku sejak</dt>
                <dd className="font-semibold text-gray-900">{item.effectiveDate}</dd>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-gray-100">
                <dt className="text-gray-500">Contoh 2 kg</dt>
                <dd className="font-bold text-gray-900">
                  {formatRupiah(item.pricePerKg * 2)}
                </dd>
              </div>
            </dl>
          </div>

          {/* Voucher yang berlaku */}
          {matchingVoucher && (
            <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm">
              <h3 className="font-bold text-gray-900 text-sm mb-3">Voucher yang berlaku</h3>
              <Link
                to="/nasabah/voucher"
                className="flex rounded-2xl border border-gray-200 overflow-hidden hover:border-eco-primary/50 transition"
              >
                <div className="w-24 bg-eco-primary text-white p-3 flex flex-col items-center justify-center text-center shrink-0">
                  <Ticket className="w-4 h-4 mb-1 opacity-90" />
                  <span className="text-lg font-extrabold leading-none">
                    {matchingVoucher.badgeValue}
                  </span>
                  <span className="text-[10px] opacity-85 mt-0.5">
                    {matchingVoucher.badgeSub}
                  </span>
                </div>
                <div className="p-3.5 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-gray-900">{matchingVoucher.title}</p>
                    {isVoucherClaimed && (
                      <span className="px-2 py-0.5 rounded-full bg-eco-soft text-eco-primary text-[10px] font-semibold">
                        Aktif
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-600 mt-1 leading-relaxed">
                    {matchingVoucher.description}
                  </p>
                  <p className="text-[11px] text-gray-400 mt-2">
                    {matchingVoucher.requirement}
                  </p>
                  <p className="text-[11px] font-semibold text-eco-primary mt-1.5">
                    {isVoucherClaimed ? 'Sudah kamu klaim' : 'Klaim di halaman Voucher ->'}
                  </p>
                </div>
              </Link>
            </div>
          )}

          {/* Setoranmu */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 text-sm">Setoranmu</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              {item.name}, {item.myStats.period}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xl font-extrabold text-gray-900">
                  {formatKg(item.myStats.weightKg)}
                </p>
                <p className="text-[11px] text-gray-500">ditimbang</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-eco-primary">
                  {formatRupiah(item.myStats.totalRp)}
                </p>
                <p className="text-[11px] text-gray-500">masuk ke saldo</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </NasabahLayout>
  );
}