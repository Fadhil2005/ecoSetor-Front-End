import { Link, useLocation, useParams } from 'react-router-dom';
import {
  Loader2,
  Check,
  Home,
  History,
  ShieldCheck,
  CircleDashed,
} from 'lucide-react';
import NasabahLayout from '../../layouts/NasabahLayout';
import { useNasabahData } from '../../context/NasabahDataContext';
import { formatRupiah } from '../../utils/formatters';

const FALLBACK_RECEIPT = {
  id: 'CR-2026-0042',
  destinationLabel: 'BRI •••• 4821 a.n. SUMARNI',
  shortDestination: 'BRI •••• 4821',
  amount: 100000,
  fee: 2500,
  received: 97500,
  remainingSaldo: 45350,
  submittedAt: '23 Nov 2026, 11.05',
  deadlineAt: '24 Nov 2026, 11.05',
  status: 'Diproses',
};

export default function StatusPencairan() {
  const { id } = useParams();
  const location = useLocation();
  const { withdrawals } = useNasabahData();

  const receipt =
    location.state?.receipt || withdrawals[id] || { ...FALLBACK_RECEIPT, id: id || FALLBACK_RECEIPT.id };

  return (
    <NasabahLayout>
      <div className="max-w-4xl mx-auto px-5 sm:px-8 py-12">
        {/* Header Status */}
        <div className="text-center max-w-lg mx-auto mb-8">
          <div className="w-16 h-16 rounded-full bg-[#FEF6DF] border-4 border-amber-100 text-[#946800] flex items-center justify-center mx-auto mb-4">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
            Pencairan sedang diproses
          </h1>
          <p className="text-sm text-gray-500 mt-2 leading-relaxed">
            {formatRupiah(receipt.received)} akan masuk ke {receipt.shortDestination} paling lambat{' '}
            {receipt.deadlineAt}. Status terbaru tampil di halaman ini dan di Riwayat.
          </p>
        </div>

        {/* 2 Kartu Status & Rincian */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Kartu Status Timeline */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-6">
              <h2 className="font-bold text-gray-900 text-base">Status</h2>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs font-semibold">
                <Loader2 className="w-3 h-3 animate-spin" />
                {receipt.status}
              </span>
            </div>

            <ol className="space-y-6 relative">
              {/* Step 1: Diajukan */}
              <li className="flex items-start gap-3.5 relative">
                <div className="w-7 h-7 rounded-full bg-eco-primary text-white flex items-center justify-center shrink-0 z-10">
                  <Check className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">Diajukan</p>
                  <p className="text-xs text-gray-500 mt-0.5">{receipt.submittedAt}</p>
                </div>
              </li>

              {/* Step 2: Disetujui admin pusat */}
              <li className="flex items-start gap-3.5 relative">
                <div className="w-7 h-7 rounded-full bg-[#F5D98B] text-[#7A5700] flex items-center justify-center shrink-0 z-10">
                  <Loader2 className="w-4 h-4 animate-spin" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">Disetujui admin pusat</p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                    Sudah dicek pengurus. Admin pusat mentransfer dan mengunggah bukti transfer.
                  </p>
                </div>
              </li>

              {/* Step 3: Dana masuk */}
              <li className="flex items-start gap-3.5 relative">
                <div className="w-7 h-7 rounded-full bg-gray-100 text-gray-400 flex items-center justify-center shrink-0 z-10">
                  <CircleDashed className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-500">Dana masuk</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Paling lambat {receipt.deadlineAt}
                  </p>
                </div>
              </li>
            </ol>
          </div>

          {/* Kartu Rincian */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h2 className="font-bold text-gray-900 text-base mb-5">Rincian</h2>
              <dl className="space-y-3 text-xs sm:text-sm">
                <div className="flex justify-between gap-2">
                  <dt className="text-gray-500">No. pencairan</dt>
                  <dd className="font-bold text-gray-900">{receipt.id}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-gray-500">Tujuan</dt>
                  <dd className="font-semibold text-gray-900 text-right">
                    {receipt.destinationLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-gray-500">Saldo berkurang</dt>
                  <dd className="font-semibold text-gray-900">{formatRupiah(receipt.amount)}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-gray-500">Biaya admin</dt>
                  <dd className="font-semibold text-gray-900">{formatRupiah(receipt.fee)}</dd>
                </div>
                <div className="pt-3 border-t border-gray-100 flex justify-between items-baseline gap-2">
                  <dt className="text-gray-600">Diterima</dt>
                  <dd className="text-lg font-extrabold text-gray-900">
                    {formatRupiah(receipt.received)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-gray-500">Sisa saldo</dt>
                  <dd className="font-semibold text-gray-900">
                    {formatRupiah(receipt.remainingSaldo)}
                  </dd>
                </div>
              </dl>
            </div>

            <p className="mt-5 pt-4 border-t border-gray-100 text-[11px] text-gray-500 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
              <span>
                Kalau pencairan gagal, saldo dikembalikan otomatis dan tercatat di Riwayat.
              </span>
            </p>
          </div>
        </div>

        {/* Tombol Bawah */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/nasabah"
            className="inline-flex items-center gap-2 bg-eco-primary hover:bg-eco-hover text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition shadow-sm"
          >
            <Home className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
          <Link
            to="/nasabah/riwayat"
            className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-sm font-semibold px-5 py-2.5 rounded-xl transition"
          >
            <History className="w-4 h-4" />
            Lihat Riwayat
          </Link>
        </div>
      </div>
    </NasabahLayout>
  );
}