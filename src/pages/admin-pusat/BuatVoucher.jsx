import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  X,
  Check,
  Ticket,
  Zap,
  MapPin,
  Calendar,
  Info,
  FileText,
} from 'lucide-react';
import { CABANG_LIST, formatRupiah } from '../../mocks/adminPusatMock';

export default function BuatVoucher() {
  const navigate = useNavigate();

  const [namaVoucher, setNamaVoucher] = useState('Bonus Plastik Desember');
  const [bentukBonus, setBentukBonus] = useState('persen'); // 'persen' | 'nominal'
  const [besarBonus, setBesarBonus] = useState(10);
  const [maksBonus, setMaksBonus] = useState(10000);
  const [kategori, setKategori] = useState('Plastik');
  const [minBerat, setMinBerat] = useState('3,0');
  const [batasPakai, setBatasPakai] = useState('1 kali per nasabah');
  const [caraDapat, setCaraDapat] = useState('klaim'); // 'klaim' | 'otomatis'
  const [cabang, setCabang] = useState('Semua cabang');
  const [kuotaTotal, setKuotaTotal] = useState(600);
  const [mulai, setMulai] = useState('1 Des 2026');
  const [sampai, setSampai] = useState('31 Des 2026');
  const [anggaran, setAnggaran] = useState(200000);

  const bonusTerbesar = bentukBonus === 'persen' ? Number(maksBonus) : Number(besarBonus);
  const tanpaAnggaran = bonusTerbesar * Number(kuotaTotal || 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    navigate('/admin-pusat/voucher');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Buat voucher</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Atur bentuk bonus, syarat, dan anggaran. Voucher tampil ke nasabah sesuai jadwal.
          </p>
        </div>

        <Link
          to="/admin-pusat/voucher"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700 self-start"
        >
          <X className="w-4 h-4" />
          Batal
        </Link>
      </div>

      {/* Main Grid */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form Card */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          {/* Informasi voucher */}
          <div className="space-y-2">
            <h2 className="font-bold text-sm text-slate-900">Informasi voucher</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nama voucher</label>
              <input
                type="text"
                value={namaVoucher}
                onChange={(e) => setNamaVoucher(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
              />
              <p className="text-[11px] text-slate-400 mt-1">Tampil di aplikasi nasabah.</p>
            </div>
          </div>

          {/* Bentuk bonus */}
          <div className="space-y-3">
            <h2 className="font-bold text-sm text-slate-900">Bentuk bonus</h2>
            <div className="inline-flex bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setBentukBonus('persen')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  bentukBonus === 'persen'
                    ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                    : 'text-slate-500'
                }`}
              >
                Persen dari nilai sampah
              </button>
              <button
                type="button"
                onClick={() => setBentukBonus('nominal')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  bentukBonus === 'nominal'
                    ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                    : 'text-slate-500'
                }`}
              >
                Nominal tetap
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Besar bonus</label>
                <div className="relative">
                  <input
                    type="number"
                    value={besarBonus}
                    onChange={(e) => setBesarBonus(e.target.value)}
                    className="w-full px-3.5 py-2 border border-emerald-400 rounded-xl text-xs font-bold text-slate-900"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    {bentukBonus === 'persen' ? '%' : 'Rp'}
                  </span>
                </div>
              </div>

              {bentukBonus === 'persen' && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Maksimal bonus per setoran
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                      Rp
                    </span>
                    <input
                      type="number"
                      value={maksBonus}
                      onChange={(e) => setMaksBonus(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Syarat */}
          <div className="space-y-3">
            <h2 className="font-bold text-sm text-slate-900">Syarat</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">Kategori sampah</label>
              <div className="flex flex-wrap gap-2">
                {['Plastik', 'Kertas', 'Logam', 'Kaca', 'Semua kategori'].map((kat) => {
                  const active = kategori === kat;
                  return (
                    <button
                      key={kat}
                      type="button"
                      onClick={() => setKategori(kat)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      {kat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Minimal berat dalam satu setoran
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={minBerat}
                    onChange={(e) => setMinBerat(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    kg
                  </span>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Batas pemakaian</label>
                <select
                  value={batasPakai}
                  onChange={(e) => setBatasPakai(e.target.value)}
                  className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-medium bg-white"
                >
                  <option>1 kali per nasabah</option>
                  <option>1 kali per minggu</option>
                  <option>Tidak dibatasi</option>
                </select>
              </div>
            </div>
          </div>

          {/* Cara mendapat */}
          <div className="space-y-2.5">
            <h2 className="font-bold text-sm text-slate-900">Cara mendapat</h2>
            <label
              onClick={() => setCaraDapat('klaim')}
              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                caraDapat === 'klaim'
                  ? 'bg-emerald-50/60 border-emerald-500'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                checked={caraDapat === 'klaim'}
                onChange={() => setCaraDapat('klaim')}
                className="mt-1 accent-[#237A46]"
              />
              <div className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700">
                <Ticket className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">Klaim dari katalog</div>
                <div className="text-[11px] text-slate-500">
                  Nasabah menekan Klaim di halaman Voucher.
                </div>
              </div>
            </label>

            <label
              onClick={() => setCaraDapat('otomatis')}
              className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                caraDapat === 'otomatis'
                  ? 'bg-emerald-50/60 border-emerald-500'
                  : 'border-slate-200 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                checked={caraDapat === 'otomatis'}
                onChange={() => setCaraDapat('otomatis')}
                className="mt-1 accent-[#237A46]"
              />
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
                <Zap className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">Otomatis saat syarat terpenuhi</div>
                <div className="text-[11px] text-slate-500">
                  Contoh: setoran pertama atau target bulanan.
                </div>
              </div>
            </label>
          </div>

          {/* Berlaku */}
          <div className="space-y-3">
            <h2 className="font-bold text-sm text-slate-900">Berlaku</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Cabang</label>
                <div className="relative">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={cabang}
                    onChange={(e) => setCabang(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-medium bg-white"
                  >
                    <option>Semua cabang</option>
                    {CABANG_LIST.map((c) => (
                      <option key={c.id}>{c.nama}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Kuota total</label>
                <div className="relative">
                  <input
                    type="number"
                    value={kuotaTotal}
                    onChange={(e) => setKuotaTotal(e.target.value)}
                    className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                    voucher
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Mulai</label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={mulai}
                    onChange={(e) => setMulai(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Sampai</label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={sampai}
                    onChange={(e) => setSampai(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Anggaran bonus</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  Rp
                </span>
                <input
                  type="number"
                  value={anggaran}
                  onChange={(e) => setAnggaran(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Voucher berhenti otomatis saat total bonus yang dibayar mencapai anggaran.
              </p>
            </div>
          </div>
        </div>

        {/* Right Live Preview & Cost Estimator */}
        <div className="lg:col-span-5 space-y-5">
          {/* Live Preview */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <h2 className="font-bold text-sm text-slate-900">Pratinjau di aplikasi nasabah</h2>

            <div className="rounded-2xl border border-slate-200 overflow-hidden flex">
              <div className="w-24 bg-[#FDF6E2] flex flex-col items-center justify-center p-3 text-center border-r border-dashed border-amber-300">
                <div className="w-6 h-6 rounded-md bg-amber-400/20 text-amber-700 flex items-center justify-center mb-1">
                  <Ticket className="w-3.5 h-3.5" />
                </div>
                <div className="text-xl font-extrabold text-amber-800">
                  {bentukBonus === 'persen' ? `${besarBonus}%` : formatRupiah(besarBonus)}
                </div>
                <div className="text-[11px] text-amber-700">bonus</div>
              </div>

              <div className="flex-1 p-3.5 flex flex-col justify-between">
                <div>
                  <div className="font-bold text-sm text-slate-900">
                    {namaVoucher || 'Nama Voucher'}
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                    Bonus {bentukBonus === 'persen' ? `${besarBonus}%` : formatRupiah(besarBonus)} dari nilai sampah {kategori.toLowerCase()}, maksimal {formatRupiah(maksBonus)}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1 text-[10px] text-slate-500">
                    <Ticket className="w-3 h-3" />
                    Minimal {minBerat} kg {kategori.toLowerCase()} dalam satu setoran
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-slate-400">
                    Berlaku {mulai} sampai {sampai}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-[#237A46] text-white text-[11px] font-semibold">
                    + Klaim
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Perkiraan biaya */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <h2 className="font-bold text-sm text-slate-900">Perkiraan biaya</h2>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Bonus terbesar per setoran</span>
                <span className="font-bold text-slate-900">{formatRupiah(bonusTerbesar)}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Kalau kuota habis tanpa anggaran</span>
                <span className="font-bold text-slate-900">{formatRupiah(tanpaAnggaran)}</span>
              </div>
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-slate-500">Batas dengan anggaran</span>
                <span className="text-sm font-extrabold text-slate-900">
                  {formatRupiah(anggaran)}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-2 text-[11px] text-slate-400">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>
                Bandingkan dengan selisih harga jual plastik ke pengepul bulan lalu sebelum menyimpan.
              </span>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold transition-colors"
              >
                <Calendar className="w-4 h-4" />
                Simpan dan Jadwalkan
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin-pusat/voucher')}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold transition-colors"
              >
                <FileText className="w-4 h-4 text-slate-500" />
                Simpan sebagai Draf
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}