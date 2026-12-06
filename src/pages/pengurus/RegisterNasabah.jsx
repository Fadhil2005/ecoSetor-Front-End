import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  X,
  User,
  CreditCard,
  Calendar,
  Phone,
  MapPin,
  Store,
  AtSign,
  UserPlus,
  Info,
  Check,
  Clock,
  Scale,
  ArrowLeft,
} from 'lucide-react';

export default function RegisterNasabah() {
  const navigate = useNavigate();

  const [nama, setNama] = useState('Ani Rahmawati');
  const [nik, setNik] = useState('3374 0412 0289 0012');
  const [tglLahir, setTglLahir] = useState('4 Februari 1989');
  const [noHp, setNoHp] = useState('0857-2210-6634');
  const [alamat, setAlamat] = useState('Dusun Krajan RT 06 / RW 02');
  const [cabang] = useState('Cabang Krajan');
  const [username, setUsername] = useState('ani.rahmawati');
  const [cocokKtp, setCocokKtp] = useState(true);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleNamaChange = (val) => {
    setNama(val);
    setUsername(val.trim().toLowerCase().replace(/\s+/g, '.'));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!cocokKtp || !nama) return;
    setIsSubmitted(true);
  };

  // LAYAR BERHASIL DIDAFTARKAN
  if (isSubmitted) {
    const newNasabahObj = {
      id: 'NSB-0063',
      nama: `Bu ${nama}`,
      inisial: nama
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      alamat,
      status: 'Menunggu verifikasi',
      saldo: 0,
      vouchers: [
        {
          id: 'VCR-BARU5K',
          nama: 'Setoran Pertama Rp5.000',
          deskripsi: 'Bonus tetap Rp5.000 untuk setoran pertama nasabah baru.',
          kategoriSyarat: 'Semua',
          minBerat: 1.0,
          nominalTetap: 5000,
        },
      ],
    };

    return (
      <div className="max-w-3xl mx-auto py-4 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <Check className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Nasabah berhasil didaftarkan</h1>
          <p className="text-xs text-slate-500">
            Bu {nama} terdaftar dengan nomor NSB-0063. Password sementara dikirim lewat SMS ke {noHp}.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card Kiri: Akun nasabah baru */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900">Akun nasabah baru</h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                <Clock className="w-3 h-3" />
                Menunggu verifikasi
              </span>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Nomor nasabah</span>
                <span className="font-bold text-slate-900">NSB-0063</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Nama</span>
                <span className="font-bold text-slate-900">Bu {nama}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Username</span>
                <span className="font-bold text-slate-900">{username}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Cabang</span>
                <span className="font-bold text-slate-900">{cabang}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Voucher</span>
                <span className="font-bold text-emerald-700">Setoran Pertama Rp5.000, aktif</span>
              </div>
            </div>
          </div>

          {/* Card Kanan: Status akun timeline */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <h2 className="font-bold text-sm text-slate-900">Status akun</h2>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-[#237A46] text-white flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="font-bold text-slate-900">Akun dibuat pengurus</div>
                  <div className="text-[11px] text-slate-400">Bu Ratna, 23 Nov 2026, 08.40</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-amber-300 text-amber-900 flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="font-bold text-slate-900">Verifikasi admin cabang</div>
                  <div className="text-[11px] text-slate-400">
                    Data dicocokkan dengan KTP, biasanya 1 hari kerja
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full border border-dashed border-slate-300 text-slate-400 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                </div>
                <div>
                  <div className="font-bold text-slate-500">Bisa mencairkan saldo</div>
                  <div className="text-[11px] text-slate-400">
                    Tunai di cabang atau ke rekening dan e-wallet
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() =>
              navigate('/pengurus/catat-setoran', { state: { nasabah: newNasabahObj } })
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold"
          >
            <Scale className="w-4 h-4" />
            Catat Setoran Pertama
          </button>
          <button
            type="button"
            onClick={() => {
              setNama('');
              setNik('');
              setTglLahir('');
              setNoHp('');
              setAlamat('');
              setUsername('');
              setIsSubmitted(false);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold"
          >
            <UserPlus className="w-4 h-4" />
            Daftarkan Nasabah Lain
          </button>
          <Link
            to="/pengurus"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-emerald-800 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Daftarkan nasabah baru</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Akun langsung bisa dipakai untuk setoran. Pencairan saldo terbuka setelah diverifikasi admin cabang.
          </p>
        </div>
        <Link
          to="/pengurus"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-semibold text-slate-700"
        >
          <X className="w-4 h-4" />
          Batal
        </Link>
      </div>

      {/* Main Split */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div>
            <h2 className="font-bold text-base text-slate-900">Data diri sesuai KTP</h2>
            <p className="text-xs text-slate-400">Semua kolom wajib diisi.</p>
          </div>

          <div className="max-w-md space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nama lengkap</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => handleNamaChange(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">NIK</label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={nik}
                  onChange={(e) => setNik(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">16 angka sesuai KTP.</p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal lahir</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={tglLahir}
                  onChange={(e) => setTglLahir(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nomor HP</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={noHp}
                  onChange={(e) => setNoHp(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-emerald-500 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Password sementara dikirim lewat SMS ke nomor ini.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Alamat</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
              />
            </div>
          </div>

          <div className="max-w-md space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Cabang</label>
              <div className="relative">
                <Store className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <select
                  disabled
                  value={cabang}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 bg-slate-50"
                >
                  <option>{cabang}</option>
                </select>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Otomatis mengikuti cabang tempatmu bertugas.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Username</label>
              <div className="relative">
                <AtSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Dibuat otomatis, bisa diubah.</p>
            </div>
          </div>

          <label className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200/80 cursor-pointer text-xs font-medium text-slate-800">
            <input
              type="checkbox"
              checked={cocokKtp}
              onChange={(e) => setCocokKtp(e.target.checked)}
              className="w-4 h-4 accent-[#237A46] rounded-xs"
            />
            <span>Saya sudah mencocokkan nama, NIK, dan alamat dengan KTP asli nasabah.</span>
          </label>
        </div>

        {/* Right Card: Setelah didaftarkan */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <h2 className="font-bold text-base text-slate-900">Setelah didaftarkan</h2>

          <ol className="space-y-3.5 text-xs text-slate-600">
            {[
              'Akun langsung aktif dengan nomor nasabah baru.',
              'Password sementara dikirim lewat SMS. Nasabah wajib menggantinya saat pertama masuk.',
              'Voucher Setoran Pertama Rp5.000 masuk otomatis.',
              'Admin cabang memverifikasi data. Sebelum itu, pencairan saldo dikunci.',
            ].map((teks, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{teks}</span>
              </li>
            ))}
          </ol>

          <button
            type="submit"
            disabled={!cocokKtp}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] disabled:bg-slate-300 text-white rounded-xl text-xs font-semibold transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            Daftarkan Nasabah
          </button>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>Pastikan nomor HP aktif dan dipegang nasabah sendiri.</span>
          </div>
        </div>
      </form>
    </div>
  );
}