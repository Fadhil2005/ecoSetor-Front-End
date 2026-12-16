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
  Copy,
  Link2,
  MessageCircle,
} from 'lucide-react';
import { usePengurusData } from '../../context/PengurusDataContext';

function formatIndoDateTime(date = new Date()) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

function formatWhatsAppNumber(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

function isValidWhatsAppNumber(phone) {
  const waNumber = formatWhatsAppNumber(phone);
  return /^628\d{7,12}$/.test(waNumber);
}

function buildWhatsAppActivationUrl({
  phone,
  namaLengkap,
  branchName,
  username,
  expiresIn,
  activationLink,
}) {
  const waPhone = formatWhatsAppNumber(phone);
  if (!waPhone || !activationLink) return '';

  const message = [
    `Halo *${namaLengkap}*,`,
    ``,
    `Akun nasabah *EcoSetor (${branchName})* milikmu sudah terdaftar dengan username *${username}*.`,
    ``,
    `Silakan buka link berikut untuk membuat password dan mengaktifkan akun (berlaku ${expiresIn}):`,
    activationLink,
    ``,
    `Terima kasih.`,
  ].join('\n');

  return `https://wa.me/${waPhone}?text=${encodeURIComponent(message)}`;
}

export default function RegisterNasabah() {
  const navigate = useNavigate();
  const { data, registerNasabah } = usePengurusData();

  const branchName = data?.branch?.nama || 'Cabang EcoSetor';
  const officerName = data?.officer?.nama || 'Pengurus';

  const [nama, setNama] = useState('');
  const [nik, setNik] = useState('');
  const [tglLahir, setTglLahir] = useState('');
  const [noHp, setNoHp] = useState('');
  const [alamat, setAlamat] = useState('');
  const [username, setUsername] = useState('');
  const [usernameEdited, setUsernameEdited] = useState(false);
  const [cocokKtp, setCocokKtp] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [createdResult, setCreatedResult] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleNamaChange = (val) => {
    setNama(val);
    if (!usernameEdited) {
      const slug = val
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, '.');
      setUsername(slug);
    }
  };

  const handleNikChange = (val) => {
    const digitsOnly = val.replace(/\D/g, '').slice(0, 16);
    setNik(digitsOnly);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (!cocokKtp || !nama.trim() || !username.trim()) return;

    if (nik.length !== 16) {
      setErrorMsg('NIK harus terdiri dari 16 digit angka sesuai KTP.');
      return;
    }

    if (!noHp.trim()) {
      setErrorMsg('Nomor WhatsApp nasabah wajib diisi untuk pengiriman link aktivasi.');
      return;
    }

    if (!isValidWhatsAppNumber(noHp)) {
      setErrorMsg('Format nomor WhatsApp tidak valid. Gunakan awalan 08 atau 628.');
      return;
    }

    // Buka tab kosong tepat saat klik tombol agar tidak diblokir popup blocker browser
    const waWindow = window.open('', '_blank');
    if (waWindow) {
      try {
        waWindow.document.title = 'Membuka WhatsApp...';
      } catch {
        // Abaikan jika browser membatasi akses dokumen tab baru
      }
    }

    setSubmitting(true);
    try {
      const cleanedPhone = noHp.replace(/[^\d+]/g, '');
      const res = await registerNasabah({
        namaLengkap: nama.trim(),
        username: username.trim(),
        nik,
        tanggalLahir: tglLahir || null,
        alamat: alamat.trim(),
        nomorHp: cleanedPhone,
      });

      const created = res?.data || {};
      const activation = res?.activation || null;
      const activationToken =
        activation?.token ||
        created?.activation_token ||
        created?.token_aktivasi ||
        '';
      const expiresIn = activation?.expires_in || '3 hari';
      const namaLengkap = created.nama_lengkap || nama.trim();
      const registeredUsername = created.username || username.trim();

      const activationLink = activationToken
        ? `${window.location.origin}/aktivasi/${encodeURIComponent(activationToken)}${
            registeredUsername
              ? `?username=${encodeURIComponent(registeredUsername)}`
              : ''
          }`
        : '';

      const waHref = buildWhatsAppActivationUrl({
        phone: cleanedPhone,
        namaLengkap,
        branchName,
        username: registeredUsername,
        expiresIn,
        activationLink,
      });

      let waAutoOpened = false;
      if (waHref) {
        if (waWindow && !waWindow.closed) {
          waWindow.opener = null;
          waWindow.location.href = waHref;
          waAutoOpened = true;
        } else {
          const fallbackWin = window.open(waHref, '_blank', 'noopener,noreferrer');
          waAutoOpened = Boolean(fallbackWin);
        }
      } else if (waWindow && !waWindow.closed) {
        waWindow.close();
      }

      setCreatedResult({
        nasabah: created,
        activation,
        activationLink,
        waHref,
        waAutoOpened,
        alamat: alamat.trim(),
        noHp: noHp.trim(),
        createdAt: formatIndoDateTime(new Date()),
      });
    } catch (err) {
      if (waWindow && !waWindow.closed) {
        waWindow.close();
      }
      setErrorMsg(err.message || 'Gagal mendaftarkan nasabah baru.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyLink = async (linkText) => {
    if (!linkText) return;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(linkText);
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = linkText;
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Abaikan jika clipboard diblokir browser
    }
  };

  // LAYAR BERHASIL DIDAFTARKAN
  if (createdResult) {
    const created = createdResult.nasabah;
    const expiresIn = createdResult.activation?.expires_in || '3 hari';
    const nomorNasabah = created.nomor_nasabah || `ECS-${created.id_nasabah || ''}`;
    const namaLengkap = created.nama_lengkap || nama;
    const registeredUsername = created.username || username;
    const activationLink = createdResult.activationLink || '';
    const waHref = createdResult.waHref || '';

    const newNasabahObj = {
      id: nomorNasabah,
      nasabahId: created.id_nasabah,
      nomorNasabah,
      nama: namaLengkap,
      username: registeredUsername,
      inisial: namaLengkap
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      alamat: createdResult.alamat || '-',
      status: 'Menunggu aktivasi',
      saldo: 0,
      vouchers: [],
    };

    return (
      <div className="max-w-3xl mx-auto py-4 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <Check className="w-6 h-6 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Nasabah berhasil didaftarkan</h1>
          <p className="text-xs text-slate-500">
            {namaLengkap} terdaftar dengan nomor{' '}
            <span className="font-semibold text-slate-700">{nomorNasabah}</span>.{' '}
            {createdResult.waAutoOpened
              ? `WhatsApp ke nomor ${createdResult.noHp} sudah dibuka otomatis—silakan tekan Kirim untuk meneruskan link aktivasi.`
              : `Klik tombol Kirim via WhatsApp di bawah untuk mengirim link aktivasi ke ${createdResult.noHp}.`}
          </p>
        </div>

        {/* Kartu Link Aktivasi */}
        {activationLink && (
          <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-start gap-3 min-w-0">
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                <Link2 className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-emerald-950">
                  Link Aktivasi Akun (berlaku {expiresIn})
                </div>
                <div className="font-mono text-xs text-emerald-900 break-all mt-1.5 bg-white/90 px-3 py-2 rounded-lg border border-emerald-200/80 select-all">
                  {activationLink}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2">
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-xl text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  {createdResult.waAutoOpened
                    ? 'Buka Ulang WhatsApp'
                    : 'Kirim via WhatsApp'}
                </a>
              )}

              <button
                type="button"
                onClick={() => handleCopyLink(activationLink)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-white hover:bg-emerald-100/60 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-semibold transition-colors"
              >
                {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedLink ? 'Link Tersalin' : 'Salin Link'}
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Card Kiri: Akun nasabah baru */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm text-slate-900">Akun nasabah baru</h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-semibold">
                <Clock className="w-3 h-3" />
                Menunggu aktivasi
              </span>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Nomor nasabah</span>
                <span className="font-bold text-slate-900">{nomorNasabah}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Nama</span>
                <span className="font-bold text-slate-900">{namaLengkap}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Username</span>
                <span className="font-bold text-slate-900">{registeredUsername}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">Cabang</span>
                <span className="font-bold text-slate-900">{branchName}</span>
              </div>
              <div className="py-2.5 flex justify-between">
                <span className="text-slate-500">No. WhatsApp</span>
                <span className="font-bold text-slate-900">{createdResult.noHp || '-'}</span>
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
                  <div className="text-[11px] text-slate-400">
                    {officerName}, {createdResult.createdAt}
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-amber-300 text-amber-900 flex items-center justify-center shrink-0 mt-0.5">
                  <Clock className="w-3.5 h-3.5" />
                </div>
                <div>
                  <div className="font-bold text-slate-900">Aktivasi akun oleh nasabah</div>
                  <div className="text-[11px] text-slate-400">
                    Nasabah membuka link aktivasi dari WhatsApp dan membuat password baru
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full border border-dashed border-slate-300 text-slate-400 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                </div>
                <div>
                  <div className="font-bold text-slate-500">Setoran & pencairan saldo</div>
                  <div className="text-[11px] text-slate-400">
                    Setoran sampah langsung bisa dicatat; pencairan terbuka setelah akun aktif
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
              setUsernameEdited(false);
              setCocokKtp(false);
              setErrorMsg('');
              setCopiedLink(false);
              setCreatedResult(null);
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
            Akun langsung tercatat di {branchName} dan dapat segera digunakan untuk setoran sampah.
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

      {errorMsg && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {/* Main Split */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Form */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <div>
            <h2 className="font-bold text-base text-slate-900">Data diri sesuai KTP</h2>
            <p className="text-xs text-slate-400">
              Nama lengkap, NIK, nomor WhatsApp, dan username wajib diisi.
            </p>
          </div>

          <div className="max-w-md space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nama lengkap <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Contoh: Ani Rahmawati"
                  value={nama}
                  onChange={(e) => handleNamaChange(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                NIK <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength={16}
                  placeholder="16 digit angka sesuai KTP"
                  value={nik}
                  onChange={(e) => handleNikChange(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                {nik.length}/16 digit angka sesuai KTP.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal lahir</label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  value={tglLahir}
                  onChange={(e) => setTglLahir(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nomor WhatsApp <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  placeholder="Contoh: 085722106634"
                  value={noHp}
                  onChange={(e) => setNoHp(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Otomatis dibuka di WhatsApp dengan pesan berisi link aktivasi setelah pendaftaran berhasil.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Alamat</label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Contoh: Dusun Krajan RT 06 / RW 02"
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
                  value={branchName}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 bg-slate-50"
                >
                  <option>{branchName}</option>
                </select>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Otomatis mengikuti cabang tempatmu bertugas.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Username <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <AtSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="Contoh: ani.rahmawati"
                  value={username}
                  onChange={(e) => {
                    setUsernameEdited(true);
                    setUsername(e.target.value);
                  }}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Dibuat otomatis dari nama, bisa diubah.</p>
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
              'Sistem membuatkan nomor nasabah unik secara otomatis.',
              'WhatsApp otomatis terbuka ke nomor nasabah dengan pesan berisi link aktivasi (berlaku 3 hari)—pengurus tinggal tekan Kirim.',
              'Pengurus sudah bisa langsung mencatat setoran sampah pertama nasabah.',
              'Pencairan saldo terbuka setelah akun nasabah diaktivasi.',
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
            disabled={!cocokKtp || submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#237A46] hover:bg-[#1B6137] disabled:bg-slate-300 text-white rounded-xl text-xs font-semibold transition-colors"
          >
            <UserPlus className="w-4 h-4" />
            {submitting ? 'Menyimpan...' : 'Daftarkan & Buka WhatsApp'}
          </button>

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>Pastikan nomor WhatsApp aktif dan dipegang nasabah sendiri.</span>
          </div>
        </div>
      </form>
    </div>
  );
}