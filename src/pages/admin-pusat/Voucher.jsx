import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Ticket,
  Coins,
  PieChart,
  Wallet,
  MapPin,
  Pencil,
  Zap,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { VOUCHER_MOCK, CABANG_LIST, formatRupiah } from '../../mocks/adminPusatMock';

export default function Voucher() {
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [cabangFilter, setCabangFilter] = useState('Semua cabang');

  const filteredVouchers = VOUCHER_MOCK.filter((v) => {
    const matchStatus = statusFilter === 'Semua' || v.status === statusFilter;
    const matchCabang =
      cabangFilter === 'Semua cabang' || v.cabang === cabangFilter || v.cabang === 'Semua cabang';
    return matchStatus && matchCabang;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Voucher</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Bonus saldo untuk setoran yang memenuhi syarat. Dipakai pengurus saat mencatat setoran.
          </p>
        </div>

        <Link
          to="/admin-pusat/voucher/buat"
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-sm font-semibold transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Buat Voucher
        </Link>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <Ticket className="w-4 h-4" />
            </span>
            Voucher aktif
          </div>
          <div className="text-3xl font-bold text-slate-900">5</div>
          <div className="text-xs text-slate-400 mt-1">1 dijadwalkan, 1 selesai</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Coins className="w-4 h-4" />
            </span>
            Bonus dibayar November
          </div>
          <div className="text-3xl font-bold text-slate-900">Rp189.600</div>
          <div className="text-xs text-slate-400 mt-1">Dari anggaran Rp490.000</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
              <PieChart className="w-4 h-4" />
            </span>
            Anggaran terpakai
          </div>
          <div className="text-3xl font-bold text-slate-900">39%</div>
          <div className="text-xs text-slate-400 mt-1">Voucher berhenti otomatis saat anggarannya habis</div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-[#FFFBEB] border border-amber-200/80 rounded-2xl px-4 py-3.5 flex items-center gap-3 text-xs text-slate-700">
        <Wallet className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>Biaya voucher:</strong> Bonus dibiayai dari selisih harga jual sampah ke pengepul. Pasang anggaran di setiap voucher supaya total bonus tetap di bawah selisih itu.
        </span>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex bg-slate-100/80 p-1 rounded-xl self-start">
            {[
              { key: 'Semua', label: 'Semua (7)' },
              { key: 'Aktif', label: 'Aktif (5)' },
              { key: 'Dijadwalkan', label: 'Dijadwalkan (1)' },
              { key: 'Selesai', label: 'Selesai (1)' },
            ].map((t) => (
              <button
                key={t.key}
                onClick={() => setStatusFilter(t.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  statusFilter === t.key
                    ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative self-start sm:self-auto">
            <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={cabangFilter}
              onChange={(e) => setCabangFilter(e.target.value)}
              className="pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700"
            >
              <option value="Semua cabang">Semua cabang</option>
              {CABANG_LIST.map((c) => (
                <option key={c.id} value={c.nama}>
                  {c.nama}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                <th className="py-3">Voucher</th>
                <th className="py-3">Bonus</th>
                <th className="py-3">Syarat</th>
                <th className="py-3">Cara dapat</th>
                <th className="py-3">Berlaku</th>
                <th className="py-3">Terpakai</th>
                <th className="py-3">Status</th>
                <th className="py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredVouchers.map((v) => {
                const progressPct = v.kuota ? Math.min(100, Math.round((v.terpakai / v.kuota) * 100)) : 0;
                return (
                  <tr key={v.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-3">
                      <div className="font-semibold text-slate-900">{v.nama}</div>
                      <div className="text-[11px] text-slate-400">
                        {v.kode}, {v.cabang}
                      </div>
                    </td>
                    <td className="py-3.5">
                      <div className="font-bold text-slate-900">{v.bonusUtama}</div>
                      <div className="text-[11px] text-slate-400">{v.bonusSub}</div>
                    </td>
                    <td className="py-3.5 text-slate-700 max-w-[200px]">{v.syarat}</td>
                    <td className="py-3.5">
                      {v.caraDapat === 'Klaim' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 font-medium">
                          <Ticket className="w-3 h-3 text-slate-400" />
                          Klaim
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 text-slate-700 font-medium">
                          <Zap className="w-3 h-3 text-amber-500" />
                          Otomatis
                        </span>
                      )}
                    </td>
                    <td className="py-3.5">
                      <div className="font-medium text-slate-800">{v.berlakuMulai}</div>
                      <div className="text-[11px] text-slate-400">{v.berlakuSampai}</div>
                    </td>
                    <td className="py-3.5 min-w-[130px]">
                      <div className="font-semibold text-slate-800">
                        {v.kuota ? `${v.terpakai} dari ${v.kuota}` : `${v.terpakai} kali`}
                      </div>
                      {v.kuota && (
                        <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden my-1">
                          <div
                            style={{ width: `${progressPct}%` }}
                            className="h-full bg-[#237A46] rounded-full"
                          />
                        </div>
                      )}
                      <div className="text-[11px] text-slate-400">
                        Bonus {formatRupiah(v.totalBonusRp)}
                      </div>
                    </td>
                    <td className="py-3.5">
                      {v.status === 'Aktif' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                          <CheckCircle2 className="w-3 h-3" />
                          Aktif
                        </span>
                      )}
                      {v.status === 'Dijadwalkan' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-medium">
                          <Clock className="w-3 h-3" />
                          Dijadwalkan
                        </span>
                      )}
                      {v.status === 'Selesai' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-medium">
                          Selesai
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 text-right">
                      <Link
                        to="/admin-pusat/voucher/buat"
                        className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-900"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Ubah
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}