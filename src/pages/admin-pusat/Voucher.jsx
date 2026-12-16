import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
  Power,
  AlertCircle,
} from 'lucide-react';
import {
  fetchVoucherAdmin,
  fetchCabangAdmin,
  fetchKategoriSampahAdmin,
  deactivateVoucherAdmin,
} from '../../services/adminPusatService';
import { formatRupiah } from '../../utils/formatters';

function getTodayYMD() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toYMD(val) {
  if (!val) return null;
  const str = String(val);
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

function formatDateIndo(val) {
  if (!val) return '-';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

function deriveVoucherStatus(v) {
  const today = getTodayYMD();
  const mulai = toYMD(v.tanggal_mulai);
  const selesai = toYMD(v.tanggal_selesai);

  if (!v.status_aktif) return 'Nonaktif';
  if (selesai && selesai < today) return 'Selesai';
  if (mulai && mulai > today) return 'Dijadwalkan';
  return 'Aktif';
}

export default function Voucher() {
  const [vouchers, setVouchers] = useState([]);
  const [cabangList, setCabangList] = useState([]);
  const [kategoriList, setKategoriList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [statusFilter, setStatusFilter] = useState('Semua');
  const [cabangFilter, setCabangFilter] = useState('all');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [voucherRows, cabangRows, kategoriRows] = await Promise.all([
        fetchVoucherAdmin(),
        fetchCabangAdmin(),
        fetchKategoriSampahAdmin().catch(() => []),
      ]);
      setVouchers(voucherRows);
      setCabangList(cabangRows);
      setKategoriList(kategoriRows);
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar voucher.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const cabangMap = useMemo(() => {
    const m = new Map();
    cabangList.forEach((c) => m.set(Number(c.id_cabang), c.nama_cabang));
    return m;
  }, [cabangList]);

  const kategoriMap = useMemo(() => {
    const m = new Map();
    kategoriList.forEach((k) => m.set(Number(k.id_kategori), k.nama_kategori));
    return m;
  }, [kategoriList]);

  const enrichedVouchers = useMemo(() => {
    return vouchers.map((v) => {
      const statusLabel = deriveVoucherStatus(v);
      const namaCabang = v.cabang_id
        ? v.nama_cabang || cabangMap.get(Number(v.cabang_id)) || `Cabang #${v.cabang_id}`
        : 'Semua cabang';
      const namaKategori = v.kategori_id
        ? v.nama_kategori || kategoriMap.get(Number(v.kategori_id)) || 'Kategori tertentu'
        : 'Semua kategori';

      const nilaiBonus = Number(v.nilai_bonus || 0);
      const maksBonus = v.maksimal_bonus ? Number(v.maksimal_bonus) : null;
      const bonusUtama =
        v.jenis_bonus === 'persentase' ? `${nilaiBonus}%` : formatRupiah(nilaiBonus);
      const bonusSub =
        v.jenis_bonus === 'persentase'
          ? maksBonus
            ? `Maks. ${formatRupiah(maksBonus)}`
            : 'Persentase nilai setor'
          : 'Nominal tetap';

      const syaratParts = [];
      if (v.minimal_berat && Number(v.minimal_berat) > 0) {
        syaratParts.push(`Min. ${Number(v.minimal_berat)} kg`);
      }
      syaratParts.push(namaKategori);
      if (v.batas_pemakaian_per_nasabah) {
        syaratParts.push(`Maks. ${v.batas_pemakaian_per_nasabah}x/nasabah`);
      }

      const terpakai = Number(
        v.total_terpakai ?? v.jumlah_terpakai ?? v.terpakai ?? v.jumlah_klaim ?? 0
      );
      const kuota = v.kuota_total !== null && v.kuota_total !== undefined ? Number(v.kuota_total) : null;
      const totalBonusRp = Number(
        v.total_bonus_terpakai ?? v.bonus_terpakai ?? v.total_bonus ?? 0
      );
      const anggaranRp = Number(v.anggaran_bonus || 0);

      return {
        ...v,
        statusLabel,
        namaCabang,
        bonusUtama,
        bonusSub,
        syaratText: syaratParts.join(' · '),
        terpakai,
        kuota,
        totalBonusRp,
        anggaranRp,
      };
    });
  }, [vouchers, cabangMap, kategoriMap]);

  const counts = useMemo(() => {
    let aktif = 0;
    let dijadwalkan = 0;
    let selesai = 0;
    let nonaktif = 0;
    let totalBonus = 0;
    let totalAnggaran = 0;

    enrichedVouchers.forEach((v) => {
      if (v.statusLabel === 'Aktif') aktif += 1;
      else if (v.statusLabel === 'Dijadwalkan') dijadwalkan += 1;
      else if (v.statusLabel === 'Selesai') selesai += 1;
      else nonaktif += 1;

      totalBonus += v.totalBonusRp;
      if (v.statusLabel === 'Aktif' || v.statusLabel === 'Dijadwalkan') {
        totalAnggaran += v.anggaranRp;
      }
    });

    const pctAnggaran =
      totalAnggaran > 0 ? Math.min(100, Math.round((totalBonus / totalAnggaran) * 100)) : 0;

    return {
      aktif,
      dijadwalkan,
      selesai,
      nonaktif,
      totalBonus,
      totalAnggaran,
      pctAnggaran,
    };
  }, [enrichedVouchers]);

  const filteredVouchers = useMemo(() => {
    return enrichedVouchers.filter((v) => {
      const matchStatus =
        statusFilter === 'Semua' || v.statusLabel === statusFilter;
      const matchCabang =
        cabangFilter === 'all' ||
        v.cabang_id === null ||
        String(v.cabang_id) === String(cabangFilter);
      return matchStatus && matchCabang;
    });
  }, [enrichedVouchers, statusFilter, cabangFilter]);

  const handleDeactivate = async (voucher) => {
    if (
      !window.confirm(
        `Nonaktifkan voucher "${voucher.nama_voucher}" (${voucher.kode_voucher})? Voucher tidak akan bisa diklaim atau dipakai lagi.`
      )
    ) {
      return;
    }
    try {
      await deactivateVoucherAdmin(voucher.id_voucher);
      await loadData();
    } catch (err) {
      setError(err.message || 'Gagal menonaktifkan voucher.');
    }
  };

  if (loading && vouchers.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat daftar voucher EcoSetor...
      </div>
    );
  }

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
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-sm font-semibold transition-colors shadow-xs self-start"
        >
          <Plus className="w-4 h-4" />
          Buat Voucher
        </Link>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <Ticket className="w-4 h-4" />
            </span>
            Voucher aktif
          </div>
          <div className="text-3xl font-bold text-slate-900">{counts.aktif}</div>
          <div className="text-xs text-slate-400 mt-1">
            {counts.dijadwalkan} dijadwalkan, {counts.selesai} selesai, {counts.nonaktif} nonaktif
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Coins className="w-4 h-4" />
            </span>
            Total anggaran aktif
          </div>
          <div className="text-3xl font-bold text-slate-900">
            {formatRupiah(counts.totalAnggaran)}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Bonus terpakai: {formatRupiah(counts.totalBonus)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
              <PieChart className="w-4 h-4" />
            </span>
            Serapan anggaran
          </div>
          <div className="text-3xl font-bold text-slate-900">{counts.pctAnggaran}%</div>
          <div className="text-xs text-slate-400 mt-1">
            Voucher berhenti saat kuota atau anggarannya habis
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-[#FFFBEB] border border-amber-200/80 rounded-2xl px-4 py-3.5 flex items-center gap-3 text-xs text-slate-700">
        <Wallet className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>Biaya voucher:</strong> Bonus dibiayai dari selisih harga jual sampah ke pengepul. Pasang anggaran di setiap voucher supaya total bonus tetap terkendali.
        </span>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex flex-wrap bg-slate-100/80 p-1 rounded-xl self-start gap-0.5">
            {[
              { key: 'Semua', label: `Semua (${vouchers.length})` },
              { key: 'Aktif', label: `Aktif (${counts.aktif})` },
              { key: 'Dijadwalkan', label: `Dijadwalkan (${counts.dijadwalkan})` },
              { key: 'Selesai', label: `Selesai (${counts.selesai})` },
              { key: 'Nonaktif', label: `Nonaktif (${counts.nonaktif})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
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
              <option value="all">Semua cabang</option>
              {cabangList.map((c) => (
                <option key={c.id_cabang} value={String(c.id_cabang)}>
                  {c.nama_cabang}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredVouchers.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
            Belum ada voucher yang sesuai dengan filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                  <th className="py-3">Voucher</th>
                  <th className="py-3">Bonus</th>
                  <th className="py-3">Syarat</th>
                  <th className="py-3">Cara dapat</th>
                  <th className="py-3">Berlaku</th>
                  <th className="py-3">Kuota & Anggaran</th>
                  <th className="py-3">Status</th>
                  <th className="py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredVouchers.map((v) => {
                  const progressPct = v.kuota
                    ? Math.min(100, Math.round((v.terpakai / v.kuota) * 100))
                    : 0;
                  return (
                    <tr key={v.id_voucher} className="hover:bg-slate-50/70">
                      <td className="py-3.5 pr-3">
                        <div className="font-semibold text-slate-900">{v.nama_voucher}</div>
                        <div className="text-[11px] text-slate-400">
                          <span className="font-mono font-semibold text-slate-600">
                            {v.kode_voucher}
                          </span>
                          {' · '}
                          {v.namaCabang}
                        </div>
                      </td>
                      <td className="py-3.5 whitespace-nowrap">
                        <div className="font-bold text-slate-900">{v.bonusUtama}</div>
                        <div className="text-[11px] text-slate-400">{v.bonusSub}</div>
                      </td>
                      <td className="py-3.5 text-slate-700 max-w-[200px]">
                        {v.syaratText}
                      </td>
                      <td className="py-3.5 whitespace-nowrap">
                        {v.cara_dapat === 'klaim' ? (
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
                      <td className="py-3.5 whitespace-nowrap">
                        <div className="font-medium text-slate-800">
                          {formatDateIndo(v.tanggal_mulai)}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          s.d. {formatDateIndo(v.tanggal_selesai)}
                        </div>
                      </td>
                      <td className="py-3.5 min-w-[140px]">
                        <div className="font-semibold text-slate-800">
                          {v.kuota ? `${v.terpakai} / ${v.kuota} kuota` : `${v.terpakai} terpakai`}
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
                          {v.anggaranRp > 0
                            ? `Anggaran ${formatRupiah(v.anggaranRp)}`
                            : 'Tanpa batas anggaran'}
                        </div>
                      </td>
                      <td className="py-3.5 whitespace-nowrap">
                        {v.statusLabel === 'Aktif' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3 h-3" />
                            Aktif
                          </span>
                        )}
                        {v.statusLabel === 'Dijadwalkan' && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-medium">
                            <Clock className="w-3 h-3" />
                            Dijadwalkan
                          </span>
                        )}
                        {(v.statusLabel === 'Selesai' || v.statusLabel === 'Nonaktif') && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-medium">
                            {v.statusLabel}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-3">
                          <Link
                            to={`/admin-pusat/voucher/buat?edit=${v.id_voucher}`}
                            className="inline-flex items-center gap-1 font-semibold text-emerald-700 hover:text-emerald-900"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Ubah
                          </Link>
                          {v.status_aktif && (
                            <button
                              type="button"
                              onClick={() => handleDeactivate(v)}
                              className="inline-flex items-center gap-1 font-semibold text-rose-600 hover:text-rose-800"
                            >
                              <Power className="w-3.5 h-3.5" />
                              Nonaktifkan
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}