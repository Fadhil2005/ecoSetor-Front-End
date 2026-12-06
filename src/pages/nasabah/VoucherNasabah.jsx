import {
  Ticket,
  Gift,
  CheckCircle2,
  Plus,
  Calendar,
  Check,
  Loader2,
  Scale,
} from 'lucide-react';
import NasabahLayout, { NasabahPageBanner } from '../../layouts/NasabahLayout';
import { useNasabahData } from '../../context/NasabahDataContext';
import { formatRupiah } from '../../utils/formatters';

function getStubClasses(variant) {
  if (variant === 'solidGreen') return 'bg-eco-primary text-white';
  if (variant === 'softGreen') return 'bg-eco-soft text-eco-primary';
  if (variant === 'softYellow') return 'bg-[#FEF6DF] text-[#946800]';
  return 'bg-gray-100 text-gray-600';
}

export default function VoucherNasabah() {
  const { data, loading, claimVoucher } = useNasabahData();

  if (loading || !data) {
    return (
      <NasabahLayout>
        <div className="max-w-6xl mx-auto px-5 py-16 text-sm text-gray-500">
          Memuat voucher...
        </div>
      </NasabahLayout>
    );
  }

  const { mine, claimable, history } = data.vouchers;
  const totalBonusReceived = history.reduce((sum, h) => sum + h.bonusAmount, 0);

  return (
    <NasabahLayout>
      <NasabahPageBanner>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">Voucher</h1>
            <p className="text-sm text-emerald-100/80 mt-1">
              Bonus saldo untuk setoran yang memenuhi syarat.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-emerald-50">
            <Ticket className="w-3.5 h-3.5 text-amber-300" />
            <span>{mine.length} voucher aktif</span>
          </div>
        </div>
      </NasabahPageBanner>

      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom Kiri (2/3) */}
        <div className="lg:col-span-2 space-y-8">
          {/* Voucher Saya */}
          <section>
            <h2 className="font-bold text-gray-900 text-base">Voucher saya</h2>
            <p className="text-xs text-gray-500 mt-0.5 mb-4">
              Dipakai otomatis saat setoranmu memenuhi syarat.
            </p>

            <div className="space-y-4">
              {mine.map((v) => (
                <div
                  key={v.id}
                  className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden flex flex-col sm:flex-row"
                >
                  <div
                    className={`sm:w-32 p-5 flex flex-col items-center justify-center text-center shrink-0 border-b sm:border-b-0 sm:border-r border-dashed border-gray-200 ${getStubClasses(
                      v.variant
                    )}`}
                  >
                    {v.progressTarget ? (
                      <Gift className="w-5 h-5 mb-1.5" />
                    ) : (
                      <Ticket className="w-5 h-5 mb-1.5" />
                    )}
                    <span className="text-xl font-extrabold leading-none">{v.badgeValue}</span>
                    <span className="text-[11px] opacity-80 mt-1">{v.badgeSub}</span>
                  </div>

                  <div className="p-5 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-gray-900 text-sm sm:text-base">{v.title}</h3>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                          v.statusLabel === 'Aktif'
                            ? 'bg-eco-soft text-eco-primary'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {v.statusLabel === 'Aktif' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Loader2 className="w-3 h-3" />
                        )}
                        {v.statusLabel}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-gray-700 mt-1">{v.description}</p>
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5 text-gray-400" />
                      {v.requirement}
                    </p>

                    {v.progressTarget && (
                      <div className="mt-3">
                        <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
                          <div
                            className="h-full bg-eco-primary rounded-full"
                            style={{
                              width: `${Math.min(
                                100,
                                (v.progressCurrent / v.progressTarget) * 100
                              )}%`,
                            }}
                          />
                        </div>
                        <p className="text-[11px] text-gray-500 mt-1">
                          {v.progressCurrent.toLocaleString('id-ID')} dari {v.progressTarget} kg
                        </p>
                      </div>
                    )}

                    <p className="text-[11px] text-gray-400 mt-3">{v.footerText}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Bisa Diklaim */}
          <section>
            <h2 className="font-bold text-gray-900 text-base">Bisa diklaim</h2>
            <p className="text-xs text-gray-500 mt-0.5 mb-4">
              Klaim dulu, lalu bawa sampah sesuai syarat ke cabang.
            </p>

            <div className="space-y-4">
              {claimable.map((v) => (
                <div
                  key={v.id}
                  className="bg-white rounded-2xl border border-gray-200/80 shadow-sm overflow-hidden flex flex-col sm:flex-row"
                >
                  <div
                    className={`sm:w-32 p-5 flex flex-col items-center justify-center text-center shrink-0 border-b sm:border-b-0 sm:border-r border-dashed border-gray-200 ${getStubClasses(
                      v.variant
                    )}`}
                  >
                    {v.canClaim ? (
                      <Ticket className="w-5 h-5 mb-1.5" />
                    ) : (
                      <Gift className="w-5 h-5 mb-1.5" />
                    )}
                    <span className="text-xl font-extrabold leading-none">{v.badgeValue}</span>
                    <span className="text-[11px] opacity-80 mt-1">{v.badgeSub}</span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-gray-900 text-sm sm:text-base">{v.title}</h3>
                        {v.upcomingBadge && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-gray-100 text-gray-600 shrink-0">
                            <Calendar className="w-3 h-3" />
                            {v.upcomingBadge}
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-gray-700 mt-1">{v.description}</p>
                      <p className="text-xs text-gray-500 mt-2 flex items-center gap-1.5">
                        <Scale className="w-3.5 h-3.5 text-gray-400" />
                        {v.requirement}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-[11px] text-gray-400">{v.footerText}</span>
                      {v.canClaim ? (
                        <button
                          type="button"
                          onClick={() => claimVoucher(v.id)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-eco-primary hover:bg-eco-hover text-white text-xs font-semibold transition"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Klaim
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled
                          className="px-4 py-2 rounded-xl bg-gray-200 text-gray-500 text-xs font-semibold cursor-not-allowed"
                        >
                          Klaim
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Riwayat Voucher */}
          <section className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <h2 className="font-bold text-gray-900 text-base">Riwayat voucher</h2>
            <p className="text-xs text-gray-500 mt-0.5 mb-4">
              Total bonus yang sudah kamu terima {formatRupiah(totalBonusReceived)}
            </p>

            <div className="divide-y divide-gray-100">
              {history.map((item) => (
                <div key={item.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-gray-100 text-gray-500 flex items-center justify-center shrink-0">
                      <Check className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{item.title}</p>
                      <p className="text-xs text-gray-500">{item.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-eco-primary">
                    +{formatRupiah(item.bonusAmount)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Kolom Kanan (1/3) */}
        <aside className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 text-sm mb-4">Cara memakai voucher</h3>
            <ol className="space-y-3 text-xs text-gray-700">
              {[
                'Klaim voucher yang kamu mau di halaman ini.',
                'Bawa sampah sesuai syarat voucher ke cabang saat jadwal buka.',
                'Pengurus memilih vouchermu saat menimbang.',
                'Bonus masuk ke saldo dan tercatat di nota.',
              ].map((text, idx) => (
                <li key={text} className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-eco-soft text-eco-primary font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{text}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 text-sm mb-4">Aturan voucher</h3>
            <ul className="space-y-2.5 text-xs text-gray-700">
              {[
                'Satu setoran memakai satu voucher.',
                'Setiap voucher punya masa berlaku, minimal berat, dan kuota.',
                'Voucher otomatis masuk sendiri saat kamu memenuhi syaratnya.',
                'Bonus tidak bisa ditukar uang tanpa setoran.',
              ].map((rule) => (
                <li key={rule} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-eco-primary shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </NasabahLayout>
  );
}