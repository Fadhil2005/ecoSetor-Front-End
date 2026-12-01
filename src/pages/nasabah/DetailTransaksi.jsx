import { Link, useParams } from 'react-router-dom';
import {
  ChevronRight,
  CheckCircle2,
  Ticket,
  ArrowRight,
  Info,
  Printer,
  ArrowLeft,
  HelpCircle,
  Recycle,
  FileText,
  Box,
  Wine,
  Landmark,
  Banknote,
} from 'lucide-react';
import NasabahLayout, { NasabahPageBanner } from '../../layouts/NasabahLayout';
import BrandLogo from '../../components/common/BrandLogo';
import { useNasabahData } from '../../context/NasabahDataContext';
import { formatRupiah, formatKg } from '../../utils/formatters';

function WasteItemBadge({ category }) {
  if (category === 'Plastik') {
    return (
      <span className="w-8 h-8 rounded-lg bg-eco-soft text-eco-primary flex items-center justify-center shrink-0">
        <Recycle className="w-4 h-4" />
      </span>
    );
  }
  if (category === 'Kertas') {
    return (
      <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
        <FileText className="w-4 h-4" />
      </span>
    );
  }
  if (category === 'Logam') {
    return (
      <span className="w-8 h-8 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center shrink-0">
        <Box className="w-4 h-4" />
      </span>
    );
  }
  return (
    <span className="w-8 h-8 rounded-lg bg-emerald-100/80 text-eco-primary flex items-center justify-center shrink-0">
      <Wine className="w-4 h-4" />
    </span>
  );
}

export default function DetailTransaksi() {
  const { id } = useParams();
  const { data, loading } = useNasabahData();

  if (loading || !data) {
    return (
      <NasabahLayout>
        <div className="max-w-6xl mx-auto px-5 py-16 text-sm text-gray-500">
          Memuat detail transaksi...
        </div>
      </NasabahLayout>
    );
  }

  const trx =
    data.transactions.find((t) => t.id === id) || data.transactions[0];
  const { profile } = data;
  const isDeposit = trx.type === 'setoran';

  const handlePrint = () => {
    window.print();
  };

  return (
    <NasabahLayout>
      {/* Hero Banner */}
      <NasabahPageBanner>
        <nav className="flex items-center gap-1.5 text-xs text-emerald-200/80 mb-2 print:hidden">
          <Link to="/nasabah/riwayat" className="hover:text-white transition">
            Riwayat transaksi
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-white font-medium">{trx.id}</span>
        </nav>
        <h1 className="text-2xl sm:text-3xl font-bold">Detail transaksi</h1>
        <p className="text-sm text-emerald-100/80 mt-1">
          {trx.title}, {trx.dateText}
        </p>
      </NasabahPageBanner>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Kolom Kiri (2/3): Kartu Nota + Aksi */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200/80 shadow-sm">
            {/* Bagian Atas Nota */}
            <div className="p-6 sm:p-8 pb-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <BrandLogo variant="dark" />
                  </div>
                  <p className="text-xs text-gray-500 pl-10 -mt-1">
                    {profile.branchName}
                  </p>
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 mt-4">
                    {isDeposit ? 'Nota Setoran' : 'Nota Pencairan'}
                  </h2>
                </div>

                <div className="text-left sm:text-right">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-eco-primary/40 bg-eco-soft/50 text-eco-primary text-xs font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {trx.status || 'Tercatat'}
                  </span>
                  <p className="text-sm font-bold text-gray-900 mt-2.5">{trx.id}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{trx.dateText}</p>
                </div>
              </div>

              {/* Meta Nasabah & Pencatat */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
                <div>
                  <p className="text-xs text-gray-500">Nasabah</p>
                  <p className="font-bold text-gray-900 mt-0.5">{profile.displayName}</p>
                  <p className="text-xs text-gray-500">{profile.nomorNasabah}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Dicatat oleh</p>
                  <p className="font-bold text-gray-900 mt-0.5">
                    {trx.recordedBy || 'Bu Ratna Wulandari'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {trx.recordedRole || 'Pengurus'}
                  </p>
                </div>
              </div>
            </div>

            {/* Garis Sobekan Nota (Perforated Divider) */}
            <div className="relative flex items-center my-1">
              <div className="w-5 h-5 rounded-full bg-[#F7FAF8] border-r border-gray-200/80 -ml-2.5 shrink-0 print:hidden" />
              <div className="flex-1 border-t border-dashed border-gray-200" />
              <div className="w-5 h-5 rounded-full bg-[#F7FAF8] border-l border-gray-200/80 -mr-2.5 shrink-0 print:hidden" />
            </div>

            {/* Bagian Bawah Nota */}
            <div className="p-6 sm:p-8 pt-6 space-y-5">
              {isDeposit ? (
                <>
                  {/* Tabel Rincian Jenis Sampah */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-gray-50/90 text-xs font-medium text-gray-500">
                          <th className="py-2.5 px-3 rounded-l-lg">Jenis sampah</th>
                          <th className="py-2.5 px-3 text-right">Berat</th>
                          <th className="py-2.5 px-3 text-right">Harga per kg</th>
                          <th className="py-2.5 px-3 text-right rounded-r-lg">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 text-xs sm:text-sm">
                        {(trx.items || []).map((item) => (
                          <tr key={item.name}>
                            <td className="py-3.5 px-3">
                              <div className="flex items-center gap-3">
                                <WasteItemBadge category={item.category} />
                                <div>
                                  <p className="font-semibold text-gray-900">{item.name}</p>
                                  <p className="text-xs text-gray-500">{item.category}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-3 text-right text-gray-700 whitespace-nowrap">
                              {formatKg(item.weightKg)}
                            </td>
                            <td className="py-3.5 px-3 text-right text-gray-700 whitespace-nowrap">
                              {formatRupiah(item.pricePerKg)}
                            </td>
                            <td className="py-3.5 px-3 text-right font-medium text-gray-900 whitespace-nowrap">
                              {formatRupiah(item.subtotal)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-gray-50/90 text-xs sm:text-sm font-bold text-gray-900">
                          <td className="py-3 px-3 rounded-l-lg">Total setoran</td>
                          <td className="py-3 px-3 text-right whitespace-nowrap">
                            {formatKg(trx.weightKg)}
                          </td>
                          <td className="py-3 px-3" />
                          <td className="py-3 px-3 text-right rounded-r-lg whitespace-nowrap">
                            {formatRupiah(trx.itemsSubtotal ?? trx.amount)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>

                  {/* Kotak Bonus Voucher (jika ada) */}
                  {trx.bonusVoucher && (
                    <div className="p-4 rounded-xl bg-[#EBF6EE] flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="w-9 h-9 rounded-lg bg-white text-eco-primary flex items-center justify-center shrink-0 shadow-xs">
                          <Ticket className="w-4 h-4" />
                        </span>
                        <div>
                          <p className="text-xs sm:text-sm font-bold text-gray-900">
                            Bonus voucher: {trx.bonusVoucher.title}
                          </p>
                          <p className="text-xs text-gray-600 mt-0.5">
                            {trx.bonusVoucher.description}
                          </p>
                        </div>
                      </div>
                      <span className="text-sm sm:text-base font-extrabold text-eco-primary shrink-0">
                        +{formatRupiah(trx.bonusVoucher.amount)}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                /* Rincian jika transaksi yang diklik adalah Pencairan Selesai */
                <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-4 space-y-3 text-xs sm:text-sm">
                  <div className="flex items-center gap-3 pb-3 border-b border-gray-200/70">
                    <span className="w-9 h-9 rounded-lg bg-amber-100/70 text-amber-800 flex items-center justify-center shrink-0">
                      {trx.subType === 'cash' ? (
                        <Banknote className="w-4 h-4" />
                      ) : (
                        <Landmark className="w-4 h-4" />
                      )}
                    </span>
                    <div>
                      <p className="font-bold text-gray-900">{trx.title}</p>
                      <p className="text-xs text-gray-500">
                        {trx.destinationLabel || trx.detailText}
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Nominal pencairan</span>
                    <span className="font-semibold text-gray-900">
                      {formatRupiah(trx.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Biaya admin</span>
                    <span className="font-semibold text-gray-900">
                      {formatRupiah(trx.fee || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-gray-200/70">
                    <span className="text-gray-700 font-semibold">Dana diterima</span>
                    <span className="font-bold text-gray-900">
                      {formatRupiah(trx.receivedAmount ?? Math.abs(trx.amount))}
                    </span>
                  </div>
                </div>
              )}

              {/* Kotak Kuning Perubahan Saldo */}
              <div className="p-4 sm:p-5 rounded-xl bg-[#FEF6DF] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3 sm:gap-5 flex-wrap">
                  <div>
                    <p className="text-[11px] font-medium text-amber-900/70">Saldo sebelum</p>
                    <p className="text-base sm:text-lg font-extrabold text-gray-900 mt-0.5">
                      {formatRupiah(trx.balanceBefore)}
                    </p>
                  </div>

                  <ArrowRight className="w-4 h-4 text-amber-700/80 shrink-0" />

                  <div>
                    <p className="text-[11px] font-medium text-amber-900/70">Saldo sesudah</p>
                    <p className="text-base sm:text-lg font-extrabold text-gray-900 mt-0.5">
                      {formatRupiah(trx.balanceAfter)}
                    </p>
                  </div>
                </div>

                <div className="sm:text-right">
                  <p className="text-[11px] font-medium text-amber-900/70">
                    {isDeposit
                      ? trx.bonusVoucher
                        ? 'Setoran dan bonus'
                        : 'Nilai setoran'
                      : 'Saldo berkurang'}
                  </p>
                  <p
                    className={`text-lg sm:text-xl font-extrabold mt-0.5 ${
                      isDeposit ? 'text-eco-primary' : 'text-gray-900'
                    }`}
                  >
                    {isDeposit ? '+' : '-'}
                    {formatRupiah(trx.amount)}
                  </p>
                </div>
              </div>

              {/* Catatan Kaki Nota */}
              <p className="text-xs text-gray-500 flex items-start gap-2 pt-1">
                <Info className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                <span>
                  {isDeposit
                    ? 'Nilai dihitung dari harga per kg yang berlaku saat penimbangan. Bonus voucher dihitung otomatis dari syarat voucher.'
                    : 'Pencairan telah diverifikasi dan diproses sesuai tujuan pencairan yang dipilih.'}
                </span>
              </p>
            </div>
          </div>

          {/* Tombol Aksi Bawah */}
          <div className="flex flex-wrap items-center gap-4 print:hidden">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 text-xs sm:text-sm font-semibold text-gray-800 shadow-xs transition"
            >
              <Printer className="w-4 h-4 text-gray-600" />
              Cetak Nota
            </button>

            <Link
              to="/nasabah/riwayat"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-eco-primary hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Riwayat
            </Link>
          </div>
        </div>

        {/* Kolom Kanan (1/3): Panduan & Bantuan */}
        <aside className="space-y-5 print:hidden">
          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 text-sm mb-4">Cara membaca nota</h3>
            <ol className="space-y-3 text-xs text-gray-700">
              {[
                'Berat ditimbang pengurus di cabang EcoSetor.',
                'Nilai setiap jenis sama dengan berat kali harga per kg yang berlaku hari itu.',
                'Bonus voucher ditambahkan kalau setoran memenuhi syarat voucher yang kamu klaim.',
                'Saldo sesudah sama dengan saldo sebelum ditambah nilai setoran dan bonus.',
              ].map((step, idx) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-eco-soft text-eco-primary font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm flex items-start gap-3">
            <HelpCircle className="w-4 h-4 text-gray-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-gray-900 text-sm">Ada yang tidak cocok?</h3>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                Tunjukkan nomor nota <strong className="text-gray-700">{trx.id}</strong> ke pengurus
                saat jadwal penimbangan.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </NasabahLayout>
  );
}