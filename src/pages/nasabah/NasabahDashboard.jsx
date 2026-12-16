import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  BookOpen,
  Clock,
  MapPin,
  Calendar,
  ChevronRight,
  History,
  Wallet,
  Ticket,
  Gift,
  Scale,
  ArrowUpRight,
  HelpCircle,
  Recycle,
  Package,
  FileText,
  Box,
} from 'lucide-react';
import NasabahLayout, { NasabahPageBanner } from '../../layouts/NasabahLayout';
import { useNasabahData } from '../../context/NasabahDataContext';
import { getBranches, DEFAULT_USER_LOCATION } from '../../services/branchService';
import { formatRupiah, formatKg } from '../../utils/formatters';

function MiniBranchMap({ branch, userLocation = DEFAULT_USER_LOCATION }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;

    const hasBranchCoords =
      Number.isFinite(branch?.lat) && Number.isFinite(branch?.lng);
    const center = hasBranchCoords
      ? [branch.lat, branch.lng]
      : [userLocation.lat, userLocation.lng];

    const map = L.map(ref.current, {
      center,
      zoom: 15,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
    }).addTo(map);

    if (hasBranchCoords) {
      const branchIcon = L.divIcon({
        className: 'custom-leaflet-marker',
        html: `<div style="width:28px;height:28px;border-radius:9999px;background:#143622;color:#fff;display:flex;align-items:center;justify-content:center;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);font-size:12px;">♻</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });
      L.marker([branch.lat, branch.lng], { icon: branchIcon }).addTo(map);
    }

    const userIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `<div style="width:12px;height:12px;border-radius:9999px;background:#F59E0B;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.3);"></div>`,
      iconSize: [12, 12],
      iconAnchor: [6, 6],
    });
    L.marker([userLocation.lat, userLocation.lng], { icon: userIcon }).addTo(map);

    return () => map.remove();
  }, [branch?.lat, branch?.lng, userLocation.lat, userLocation.lng]);

  return (
    <div
      ref={ref}
      className="w-full h-36 rounded-xl overflow-hidden border border-gray-100 z-0"
    />
  );
}

export default function NasabahDashboard() {
  const { data, loading } = useNasabahData();
  const [chartTab, setChartTab] = useState('grafik'); // 'grafik' | 'tabel'
  const [imgErr, setImgErr] = useState(false);
  const [branches, setBranches] = useState([]);
  const [userLocation, setUserLocation] = useState(DEFAULT_USER_LOCATION);

  useEffect(() => {
    let active = true;
    getBranches()
      .then((res) => {
        if (!active) return;
        if (Array.isArray(res?.branches)) setBranches(res.branches);
        if (res?.userLocation) setUserLocation(res.userLocation);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (loading || !data) {
    return (
      <NasabahLayout>
        <div className="max-w-6xl mx-auto px-5 py-16 text-sm text-gray-500">
          Memuat beranda nasabah...
        </div>
      </NasabahLayout>
    );
  }

  const { profile, monthlyDeposits, transactions, vouchers, wasteItems } = data;
  const availableBranches =
    Array.isArray(data?.branches) && data.branches.length > 0
      ? data.branches
      : branches;

  const myBranch =
    availableBranches.find(
      (b) =>
        (profile.cabangId && String(b.id) === String(profile.cabangId)) ||
        (b.name || '').toLowerCase() ===
          (profile.branchName || '').toLowerCase()
    ) ||
    availableBranches[0] || {
      name: profile.branchName || 'Cabang EcoSetor',
      statusLabel: 'Cabang aktif',
      address: profile.shortAddress || 'Alamat cabang belum tersedia',
      schedule: 'Lihat jadwal operasional di halaman lokasi',
      lat: null,
      lng: null,
    };

  const recentDeposits = transactions
    .filter((t) => t.type === 'setoran')
    .slice(0, 2);
  const totalKg = monthlyDeposits.reduce((acc, m) => acc + m.kg, 0);
  const totalSetoran = monthlyDeposits.reduce((acc, m) => acc + m.count, 0);
  const highestKg = Math.max(...monthlyDeposits.map((m) => m.kg), 0);
  const maxChartKg = Math.max(20, Math.ceil(highestKg / 5) * 5);
  const chartTicks = [
    maxChartKg,
    Math.round(maxChartKg * 0.75),
    Math.round(maxChartKg * 0.5),
    Math.round(maxChartKg * 0.25),
    0,
  ];
  const firstMonthLabel = monthlyDeposits[0]
    ? `${monthlyDeposits[0].month} ${monthlyDeposits[0].year || new Date().getFullYear()}`
    : '';

  const featuredPrices = [
    wasteItems.find((w) => w.slug === 'kaleng-aluminium'),
    wasteItems.find((w) => w.slug === 'botol-pet-bening'),
    wasteItems.find((w) => w.slug === 'kertas-hvs'),
    wasteItems.find((w) => w.slug === 'kardus'),
  ].filter(Boolean);

  return (
    <NasabahLayout>
      {/* Hero Banner */}
      <NasabahPageBanner extraBottomPadding>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Selamat pagi, {profile.displayName}
            </h1>
            <p className="text-sm text-emerald-100/80 mt-1">
              Nomor nasabah {profile.nomorNasabah}, {profile.shortAddress}
            </p>
          </div>
          <Link
            to="/nasabah/lokasi"
            className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-emerald-50 transition"
          >
            <Clock className="w-3.5 h-3.5 text-amber-300" />
            <span>{profile.branchOpenUntil}</span>
          </Link>
        </div>
      </NasabahPageBanner>

      {/* Main Grid */}
      <div className="max-w-6xl mx-auto px-5 sm:px-8 -mt-16 pb-12 space-y-6 relative z-10">
        {/* Row 1: Buku Tabungan Digital + Cabang Kamu */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Kartu Buku Tabungan Digital */}
          <div className="lg:col-span-2 bg-[#FEF6DF] rounded-2xl border border-amber-200/70 p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="inline-flex items-center gap-2 text-sm font-semibold text-amber-950">
                  <span className="w-7 h-7 rounded-lg bg-amber-200/80 text-amber-900 flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </span>
                  <span>Buku tabungan digital</span>
                </div>
                <span className="text-xs font-semibold text-amber-900/70">
                  {profile.nomorNasabah}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div className="sm:col-span-2">
                  <p className="text-xs text-amber-900/70 font-medium">
                    Saldo tabungan
                  </p>
                  <p className="text-4xl font-extrabold text-gray-900 tracking-tight mt-1">
                    {formatRupiah(profile.saldo)}
                  </p>

                  <div className="mt-4 pt-3 border-t border-amber-300/50 space-y-2">
                    {recentDeposits.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-3 text-amber-950/80">
                          <span className="text-amber-900/60 w-20 shrink-0">
                            {item.shortDate}
                          </span>
                          <Link
                            to={`/nasabah/riwayat/${item.id}`}
                            className="font-medium hover:underline"
                          >
                            Setoran {item.id}
                          </Link>
                        </div>
                        <span className="font-bold text-eco-primary">
                          +{formatRupiah(item.amount)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <Link
                      to="/nasabah/cairkan-saldo"
                      className="inline-flex items-center gap-2 bg-eco-primary hover:bg-eco-hover text-white text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition shadow-sm"
                    >
                      <Wallet className="w-4 h-4" />
                      Cairkan Saldo
                    </Link>
                    <Link
                      to="/nasabah/riwayat"
                      className="inline-flex items-center gap-2 bg-white hover:bg-amber-50 text-gray-800 border border-amber-200 text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition"
                    >
                      <History className="w-4 h-4 text-gray-500" />
                      Lihat Riwayat
                    </Link>
                  </div>
                </div>

                {/* Ilustrasi kanan bawah */}
                <div className="hidden sm:flex justify-end items-end">
                  {!imgErr ? (
                    <img
                      src="/images/auth-illustration-nasabah.png"
                      alt="Ilustrasi tabungan sampah"
                      className="w-36 h-36 object-contain"
                      onError={() => setImgErr(true)}
                    />
                  ) : (
                    <div className="w-28 h-28 rounded-full bg-amber-200/50 flex items-center justify-center text-eco-primary">
                      <Recycle className="w-12 h-12" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Kartu Cabang Kamu */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="font-bold text-gray-900 text-base">Cabang kamu</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-eco-soft text-eco-primary">
                  {myBranch.statusLabel}
                </span>
              </div>

              <MiniBranchMap branch={myBranch} userLocation={userLocation} />

              <div className="mt-3.5">
                <p className="font-bold text-sm text-gray-900">{myBranch.name}</p>
                <p className="text-xs text-gray-500 mt-0.5 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                  <span>{myBranch.address}</span>
                </p>
                <p className="text-xs text-gray-500 mt-1 flex items-start gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                  <span>{myBranch.schedule}</span>
                </p>
              </div>
            </div>

            <Link
              to="/nasabah/lokasi"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-eco-primary hover:underline"
            >
              Lihat semua cabang
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Row 2: Grafik Setoran Bulanan + Voucher Kamu */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Grafik / Tabel Setoran */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
              <div>
                <h2 className="font-bold text-gray-900 text-base">
                  Sampah yang kamu setor per bulan
                </h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Total {formatKg(totalKg)} dari {totalSetoran} setoran sejak{' '}
                  {firstMonthLabel}
                </p>
              </div>

              <div className="inline-flex rounded-xl bg-gray-100 p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setChartTab('grafik')}
                  className={`px-3 py-1 rounded-lg transition ${
                    chartTab === 'grafik'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Grafik
                </button>
                <button
                  type="button"
                  onClick={() => setChartTab('tabel')}
                  className={`px-3 py-1 rounded-lg transition ${
                    chartTab === 'tabel'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  Tabel
                </button>
              </div>
            </div>

            {chartTab === 'grafik' ? (
              <div className="relative pt-4">
                <div className="flex items-end gap-3 h-48 border-b border-gray-200 pb-1 pl-9 relative">
                  {chartTicks.map((tick) => (
                    <div
                      key={tick}
                      style={{ bottom: `${(tick / maxChartKg) * 100}%` }}
                      className="absolute left-0 right-0 flex items-center pointer-events-none"
                    >
                      <span className="text-[10px] text-gray-400 w-8">{tick} kg</span>
                      <div className="flex-1 border-t border-dashed border-gray-100" />
                    </div>
                  ))}

                  <div className="relative z-10 flex-1 grid grid-cols-7 gap-2 sm:gap-4 h-full items-end">
                    {monthlyDeposits.map((item) => {
                      const heightPct = Math.min(100, (item.kg / maxChartKg) * 100);
                      const showTopLabel = item.kg > 0;
                      return (
                        <div
                          key={item.month}
                          className="flex flex-col items-center h-full justify-end"
                        >
                          {showTopLabel && (
                            <span className="text-[10px] font-semibold text-gray-700 mb-1">
                              {formatKg(item.kg)}
                            </span>
                          )}
                          <div
                            title={`${item.month}: ${formatKg(item.kg)}`}
                            style={{
                              height: `${heightPct}%`,
                              minHeight: item.kg > 0 ? '6px' : '0px',
                            }}
                            className={`w-4 sm:w-5 rounded-t-md transition-all ${
                              item.isCurrent ? 'bg-[#74C08A]' : 'bg-eco-primary'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-2 sm:gap-4 pl-9 pt-2 text-center">
                  {monthlyDeposits.map((item) => (
                    <div key={item.month} className="leading-tight">
                      <p className="text-[11px] font-medium text-gray-600">
                        {item.month}
                      </p>
                      {item.sublabel && (
                        <p className="text-[10px] text-gray-400">{item.sublabel}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-500">
                      <th className="py-2 font-semibold">Bulan</th>
                      <th className="py-2 font-semibold">Frekuensi</th>
                      <th className="py-2 font-semibold text-right">Total Berat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {monthlyDeposits.map((item) => (
                      <tr key={item.month}>
                        <td className="py-2.5 font-medium text-gray-900">
                          {item.month} {item.year || new Date().getFullYear()}{' '}
                          {item.isCurrent ? '(berjalan)' : ''}
                        </td>
                        <td className="py-2.5 text-gray-600">{item.count} setoran</td>
                        <td className="py-2.5 font-semibold text-gray-900 text-right">
                          {formatKg(item.kg)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Voucher Kamu */}
          <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h2 className="font-bold text-gray-900 text-base">Voucher kamu</h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-eco-soft text-eco-primary">
                  <Ticket className="w-3 h-3" />
                  {vouchers.mine.length} aktif
                </span>
              </div>

              <div className="divide-y divide-gray-100">
                {vouchers.mine.slice(0, 2).map((v) => (
                  <div key={v.id} className="py-3 first:pt-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-eco-soft text-eco-primary flex items-center justify-center shrink-0">
                          {v.progressTarget ? (
                            <Gift className="w-4 h-4" />
                          ) : (
                            <Ticket className="w-4 h-4" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-gray-900">{v.title}</p>
                          {v.shortExpiry && (
                            <p className="text-[11px] text-gray-500 mt-0.5">
                              {v.shortExpiry}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="text-xs font-bold text-eco-primary shrink-0">
                        {v.shortValue || v.badgeValue}
                      </span>
                    </div>

                    {v.progressTarget && (
                      <div className="mt-2.5 pl-10">
                        <div className="w-full h-1.5 rounded-full bg-gray-100 overflow-hidden">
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
                          {formatKg(v.progressCurrent).replace(' kg', '')} dari{' '}
                          {v.progressTarget} kg
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <Link
              to="/nasabah/voucher"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-eco-primary hover:underline"
            >
              Lihat semua voucher
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Row 3: Transaksi Terakhir + Harga per kg & Catatan */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Transaksi Terakhir */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200/80 p-6 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h2 className="font-bold text-gray-900 text-base">
                Transaksi terakhir
              </h2>
              <Link
                to="/nasabah/riwayat"
                className="inline-flex items-center gap-1 text-xs font-semibold text-eco-primary hover:underline"
              >
                Lihat semua riwayat
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-gray-100">
              {transactions.slice(0, 5).map((trx) => {
                const isDeposit = trx.type === 'setoran';
                const detailLink =
                  trx.type === 'pencairan' && trx.status === 'Diproses'
                    ? `/nasabah/pencairan/${trx.id}`
                    : `/nasabah/riwayat/${trx.id}`;

                return (
                  <Link
                    key={trx.id}
                    to={detailLink}
                    className="py-3.5 flex items-center justify-between gap-3 hover:bg-gray-50/70 -mx-2 px-2 rounded-xl transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                          isDeposit
                            ? 'bg-eco-soft text-eco-primary'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {isDeposit ? (
                          <Scale className="w-4 h-4" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {trx.title}
                        </p>
                        <p className="text-xs text-gray-500 truncate mt-0.5">
                          {trx.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 text-right">
                      <div>
                        <p
                          className={`text-sm font-bold ${
                            isDeposit ? 'text-eco-primary' : 'text-gray-900'
                          }`}
                        >
                          {isDeposit ? '+' : '-'}
                          {formatRupiah(trx.amount)}
                        </p>
                        <p className="text-[11px] text-gray-400">
                          Saldo {formatRupiah(trx.balanceAfter)}
                        </p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-300" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Kanan: Harga per kg + Info Catatan Tidak Cocok */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-sm">
              <h2 className="font-bold text-gray-900 text-base">Harga per kg</h2>
              <p className="text-xs text-gray-500 mt-0.5 mb-4">
                Berlaku sejak 1 Sep 2026
              </p>

              <div className="space-y-3">
                {featuredPrices.map((item) => {
                  const IconComp =
                    item.category === 'Plastik'
                      ? Recycle
                      : item.category === 'Kertas'
                      ? FileText
                      : item.category === 'Logam'
                      ? Box
                      : Package;
                  return (
                    <Link
                      key={item.slug}
                      to={`/nasabah/jenis-sampah/${item.slug}`}
                      className="flex items-center justify-between gap-2 hover:bg-gray-50 -mx-2 px-2 py-1 rounded-lg transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-lg bg-gray-100 text-gray-700 flex items-center justify-center shrink-0">
                          <IconComp className="w-4 h-4" />
                        </span>
                        <div>
                          <p className="text-xs font-semibold text-gray-900">
                            {item.name}
                          </p>
                          <p className="text-[11px] text-gray-400">
                            {item.category}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-gray-900">
                        {formatRupiah(item.pricePerKg)}{' '}
                        <span className="font-normal text-gray-400">per kg</span>
                      </span>
                    </Link>
                  );
                })}
              </div>

              <Link
                to="/nasabah/jenis-sampah"
                className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-eco-primary hover:underline"
              >
                Lihat jenis dan syarat sampah
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200/80 p-4 shadow-sm flex items-start gap-3">
              <HelpCircle className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-gray-900">
                  Catatan tidak cocok?
                </p>
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                  Tunjukkan nomor nota di riwayat ke pengurus saat jadwal penimbangan.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </NasabahLayout>
  );
}