import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  X,
  Search,
  Check,
  Wallet,
  Lock,
  Clock,
  Scale,
  AlertCircle,
  Info,
  Printer,
  Home,
} from 'lucide-react';
import { NASABAH_CABANG_MOCK, formatRupiah } from '../../mocks/pengurusMock';

export default function TarikTunai() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('Wartini');
  const [selectedNasabah, setSelectedNasabah] = useState(NASABAH_CABANG_MOCK[1]); // Bu Wartini
  const [nominal, setNominal] = useState(50000);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const isVerified = selectedNasabah.status === 'Terverifikasi';
  const saldoTersedia = selectedNasabah.saldo;
  const isSaldoCukup = nominal > 0 && nominal <= saldoTersedia;
  const saldoSetelah = saldoTersedia - nominal;

  const filteredList = NASABAH_CABANG_MOCK.filter(
    (n) =>
      n.nama.toLowerCase().includes(search.toLowerCase()) ||
      n.id.toLowerCase().includes(search.toLowerCase())
  );

  // LAYAR BUKTI PENARIKAN BERHASIL
  if (isSuccess) {
    return (
      <div className="max-w-xl mx-auto py-4 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <Check className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Tarik tunai berhasil dicatat</h1>
          <p className="text-xs text-slate-500">
            Bukti TRK-2026-0034 sudah masuk ke akun {selectedNasabah.nama}. Saldonya sekarang{' '}
            {formatRupiah(saldoSetelah)}.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex items-start justify-between">
            <div>
              <div className="font-bold text-sm text-slate-900">EcoSetor</div>
              <div className="text-[11px] text-slate-400">Cabang Krajan</div>
              <div className="text-lg font-extrabold text-slate-900 mt-2">Bukti Penarikan</div>
            </div>
            <div className="text-right space-y-1">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border border-emerald-500 text-emerald-700 text-[11px] font-semibold">
                <Check className="w-3 h-3" />
                Tercatat
              </span>
              <div className="text-xs font-bold text-slate-800">TRK-2026-0034</div>
              <div className="text-[11px] text-slate-400">23 Nov 2026, 10.40</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-dashed border-slate-200 text-xs">
            <div>
              <div className="text-[11px] text-slate-400">Nasabah</div>
              <div className="font-bold text-slate-900 mt-0.5">{selectedNasabah.nama}</div>
              <div className="text-[11px] text-slate-400">{selectedNasabah.id}</div>
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Diproses oleh</div>
              <div className="font-bold text-slate-900 mt-0.5">Bu Ratna Wulandari</div>
              <div className="text-[11px] text-slate-400">Pengurus</div>
            </div>
          </div>

          <div className="divide-y divide-slate-100 text-xs border-t border-slate-100">
            <div className="py-3 flex justify-between">
              <span className="text-slate-500">Jenis transaksi</span>
              <span className="font-bold text-slate-900">Tarik tunai</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="text-slate-500">Dibayar</span>
              <span className="font-bold text-slate-900">Tunai di cabang EcoSetor</span>
            </div>
            <div className="py-3 flex justify-between items-center">
              <span className="text-slate-500">Nominal penarikan</span>
              <span className="text-base font-extrabold text-slate-900">
                −{formatRupiah(nominal)}
              </span>
            </div>
          </div>

          <div className="bg-[#FAF4DE] rounded-xl p-4">
            <div className="text-[11px] text-slate-500">Saldo sebelum → Saldo sesudah</div>
            <div className="text-base font-extrabold text-slate-900 mt-0.5">
              {formatRupiah(saldoTersedia)} → {formatRupiah(saldoSetelah)}
            </div>
          </div>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Info className="w-3.5 h-3.5" />
            <span>Simpan nomor bukti ini untuk mencocokkan saldo di riwayat.</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/pengurus"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold"
          >
            <Home className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-semibold"
          >
            <Printer className="w-4 h-4" />
            Cetak Bukti
          </button>
          <button
            onClick={() => {
              setIsSuccess(false);
              setNominal(20000);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-emerald-800 hover:underline"
          >
            <Wallet className="w-4 h-4" />
            Tarik Tunai Lagi
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tarik tunai</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Untuk nasabah terverifikasi. Saldo dipotong setelah penarikan dikonfirmasi.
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-6">
          <div className="space-y-2.5">
            <h2 className="font-bold text-sm text-slate-900">Pilih nasabah</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Cari nasabah</label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Ketik nama atau nomor nasabah (misal: Wartini, Ani)"
                  className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-xs"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Ketik nama atau nomor nasabah, lalu pilih dari daftar.
              </p>

              {/* Quick dropdown hasil pencarian jika ketik nama lain */}
              {search && filteredList.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {filteredList.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        setSelectedNasabah(n);
                        setNominal(n.status === 'Terverifikasi' ? Math.min(50000, n.saldo) : 0);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                        selectedNasabah.id === n.id
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {n.nama} ({n.id})
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Selected Nasabah Box */}
            <div className="bg-slate-50/90 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#E8D59E] text-amber-900 font-bold text-sm flex items-center justify-center">
                    {selectedNasabah.inisial}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900">
                        {selectedNasabah.nama}
                      </span>
                      {isVerified ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-medium">
                          <Check className="w-3 h-3" />
                          Terverifikasi
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-medium">
                          <Clock className="w-3 h-3" />
                          Menunggu verifikasi
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {selectedNasabah.id}, {selectedNasabah.alamat}
                    </div>
                  </div>
                </div>

                {!isVerified && (
                  <div className="text-right">
                    <div className="text-[11px] text-slate-400">Saldo</div>
                    <div className="text-base font-extrabold text-slate-900">
                      {formatRupiah(selectedNasabah.saldo)}
                    </div>
                  </div>
                )}
              </div>

              {isVerified && (
                <div className="inline-block bg-[#FAF4DE] px-4 py-2.5 rounded-xl">
                  <div className="text-[11px] text-amber-800/80">Saldo tersedia</div>
                  <div className="text-lg font-extrabold text-slate-900">
                    {formatRupiah(selectedNasabah.saldo)}
                  </div>
                </div>
              )}
            </div>

            {/* Warning jika Akun Belum Terverifikasi */}
            {!isVerified && (
              <div className="bg-[#FFFBEB] border border-amber-200 rounded-xl p-4 flex items-start gap-3 text-xs">
                <div className="p-2 rounded-lg bg-white text-amber-700 shrink-0">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-slate-900">Tarik tunai belum bisa diproses</div>
                  <p className="text-slate-600 mt-0.5 leading-relaxed">
                    Akun {selectedNasabah.nama} masih menunggu verifikasi admin cabang. Setoran tetap bisa dicatat dan saldonya tetap bertambah.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Isi Nominal */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h2 className="font-bold text-sm text-slate-900">Isi nominal</h2>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nominal penarikan
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                  Rp
                </span>
                <input
                  type="number"
                  disabled={!isVerified}
                  value={nominal}
                  onChange={(e) => setNominal(Number(e.target.value))}
                  className={`w-full pl-11 pr-4 py-2.5 rounded-xl text-base font-extrabold border ${
                    !isVerified
                      ? 'bg-slate-100 border-slate-200 text-slate-400'
                      : !isSaldoCukup && nominal > 0
                      ? 'bg-white border-rose-500 text-slate-900'
                      : 'bg-white border-emerald-500 text-slate-900'
                  }`}
                />
              </div>

              {!isVerified ? (
                <p className="text-[11px] text-slate-400 mt-1">
                  Terbuka setelah akun diverifikasi.
                </p>
              ) : !isSaldoCukup && nominal > 0 ? (
                <p className="inline-flex items-center gap-1 text-[11px] text-rose-600 font-medium mt-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  Saldo tidak mencukupi. Maksimal penarikan {formatRupiah(saldoTersedia)}.
                </p>
              ) : (
                <p className="text-[11px] text-slate-400 mt-1">
                  Maksimal {formatRupiah(saldoTersedia)} sesuai saldo tersedia.
                </p>
              )}
            </div>

            {isVerified && (
              <div className="flex flex-wrap gap-2 pt-1">
                {[
                  { label: 'Rp20.000', val: 20000 },
                  { label: 'Rp50.000', val: 50000 },
                  { label: `Seluruh saldo, ${formatRupiah(saldoTersedia)}`, val: saldoTersedia },
                ].map((preset) => {
                  const active = nominal === preset.val;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => setNominal(preset.val)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {active && <Check className="w-3 h-3" />}
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {isVerified && (
            <div className="bg-[#FAF4DE] rounded-xl px-4 py-3 flex items-center gap-3 text-xs text-slate-700">
              <Wallet className="w-4 h-4 text-amber-700 shrink-0" />
              <span>
                Siapkan uang tunai sebelum menekan Proses. Bukti penarikan masuk ke akun nasabah.
              </span>
            </div>
          )}
        </div>

        {/* Right Summary Card */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <h2 className="font-bold text-base text-slate-900">Ringkasan penarikan</h2>

          {isVerified ? (
            <>
              <div className="divide-y divide-slate-100 text-xs">
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Saldo tersedia</span>
                  <span className="font-bold text-slate-900">{formatRupiah(saldoTersedia)}</span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Nominal penarikan</span>
                  <span
                    className={`font-bold ${
                      isSaldoCukup ? 'text-slate-900' : 'text-rose-600'
                    }`}
                  >
                    −{formatRupiah(nominal)}
                  </span>
                </div>
                <div className="py-3 flex justify-between items-center">
                  <span className="text-slate-600 font-medium">Saldo setelah penarikan</span>
                  <span
                    className={`text-base font-extrabold ${
                      isSaldoCukup ? 'text-slate-900' : 'text-rose-600'
                    }`}
                  >
                    {isSaldoCukup ? formatRupiah(saldoSetelah) : 'Tidak cukup'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={!isSaldoCukup}
                onClick={() => setShowConfirmModal(true)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] disabled:bg-slate-300 text-white rounded-xl text-xs font-semibold transition-colors"
              >
                <Wallet className="w-4 h-4" />
                Proses Penarikan
              </button>

              {!isSaldoCukup ? (
                <div className="flex items-center gap-1.5 text-[11px] text-rose-600">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Ubah nominal supaya tidak lebih dari saldo tersedia.</span>
                </div>
              ) : (
                <div className="flex items-start gap-1.5 text-[11px] text-slate-400">
                  <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                  <span>
                    Saldo baru berubah setelah kamu menekan Ya, Proses di jendela konfirmasi.
                  </span>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="divide-y divide-slate-100 text-xs">
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Saldo</span>
                  <span className="font-bold text-slate-900">{formatRupiah(saldoTersedia)}</span>
                </div>
                <div className="py-2.5 flex justify-between items-center">
                  <span className="text-slate-500">Status akun</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                    <Clock className="w-3 h-3" />
                    Menunggu verifikasi
                  </span>
                </div>
                <div className="py-2.5 flex justify-between">
                  <span className="text-slate-500">Didaftarkan</span>
                  <span className="font-bold text-slate-900">
                    {selectedNasabah.didaftarkan || '23 Nov 2026, 08.40'}
                  </span>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  disabled
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-slate-200 text-slate-400 rounded-xl text-xs font-semibold cursor-not-allowed"
                >
                  <Wallet className="w-4 h-4" />
                  Proses Penarikan
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate('/pengurus/catat-setoran', { state: { nasabah: selectedNasabah } })
                  }
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-xl text-xs font-semibold"
                >
                  <Scale className="w-4 h-4 text-emerald-700" />
                  Catat Setoran untuk {selectedNasabah.nama.split(' ').slice(0, 2).join(' ')}
                </button>
              </div>

              <div className="flex items-start gap-1.5 text-[11px] text-slate-400">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>
                  Sampaikan ke nasabah bahwa verifikasi biasanya selesai dalam 1 hari kerja.
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* MODAL KONFIRMASI PENARIKAN */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="w-11 h-11 rounded-xl bg-[#FAF4DE] text-amber-800 flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-900">
                Proses penarikan {formatRupiah(nominal)}?
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Saldo <strong>{selectedNasabah.nama}</strong> ({selectedNasabah.id}) berkurang dari{' '}
                {formatRupiah(saldoTersedia)} menjadi{' '}
                <strong>{formatRupiah(saldoSetelah)}</strong>.
              </p>
              <p className="text-[11px] text-slate-400">
                Serahkan uang tunai {formatRupiah(nominal)} ke nasabah. Bukti penarikan langsung masuk ke akunnya.
              </p>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  setIsSuccess(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold"
              >
                <Check className="w-4 h-4" />
                Ya, Proses
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}