import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  UserPlus,
  Store,
  UserCheck,
  UserX,
  MapPin,
  Search,
  Pencil,
  Power,
  CheckCircle2,
  Eye,
  Minus,
  Info,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  fetchPengurusAdmin,
  fetchCabangAdmin,
  createPengurusAdmin,
  updatePengurusAdmin,
  deactivatePengurusAdmin,
} from '../../services/adminPusatService';

const HAK_AKSES_MATRIX = [
  {
    fitur: 'Kelola cabang, harga, dan klasifikasi sampah',
    pusat: 'ok:Penuh',
    pengurus: 'eye:Lihat',
    nasabah: 'eye:Lihat',
  },
  {
    fitur: 'Kelola akun pengurus',
    pusat: 'ok:Penuh',
    pengurus: 'no:Tidak ada',
    nasabah: 'no:Tidak ada',
  },
  {
    fitur: 'Daftarkan nasabah baru di cabang',
    pusat: 'eye:Pantau semua cabang',
    pengurus: 'ok:Cabang sendiri',
    nasabah: 'no:Tidak ada',
  },
  {
    fitur: 'Catat setoran sampah & proses tarik tunai',
    pusat: 'eye:Lihat & verifikasi',
    pengurus: 'ok:Cabang sendiri',
    nasabah: 'eye:Riwayat sendiri',
  },
  {
    fitur: 'Kelola voucher promo',
    pusat: 'ok:Buat & kelola',
    pengurus: 'eye:Terapkan saat setor',
    nasabah: 'ok:Klaim voucher',
  },
  {
    fitur: 'Persetujuan pencairan bank / e-wallet',
    pusat: 'ok:Setujui & transfer',
    pengurus: 'ok:Teruskan / tolak',
    nasabah: 'ok:Ajukan',
  },
];

function getInitials(name) {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'PG';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

function formatLastLogin(iso) {
  if (!iso) return 'Belum pernah masuk';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

export default function AkunDanAkses() {
  const [pengurusList, setPengurusList] = useState([]);
  const [cabangList, setCabangList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [tabStatus, setTabStatus] = useState('Semua');
  const [cabangFilter, setCabangFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Modal Tambah / Ubah Pengurus
  const [modalMode, setModalMode] = useState(null); // 'create' | 'edit' | null
  const [editingAccount, setEditingAccount] = useState(null);
  const [formNama, setFormNama] = useState('');
  const [formUsername, setFormUsername] = useState('');
  const [formCabangId, setFormCabangId] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Banner hasil pembuatan akun (password sementara)
  const [createdInfo, setCreatedInfo] = useState(null);
  const [copiedPwd, setCopiedPwd] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [pengurusRows, cabangRows] = await Promise.all([
        fetchPengurusAdmin(),
        fetchCabangAdmin(),
      ]);
      setPengurusList(pengurusRows);
      setCabangList(cabangRows);
    } catch (err) {
      setError(err.message || 'Gagal memuat data akun pengurus.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const aktifCount = useMemo(
    () => pengurusList.filter((p) => p.status === 'aktif').length,
    [pengurusList]
  );
  const nonaktifCount = useMemo(
    () => pengurusList.filter((p) => p.status !== 'aktif').length,
    [pengurusList]
  );

  const filteredAkun = useMemo(() => {
    const q = search.trim().toLowerCase();
    return pengurusList.filter((a) => {
      const matchCabang =
        cabangFilter === 'all' || String(a.cabang_id) === String(cabangFilter);
      const matchSearch =
        !q ||
        (a.nama_lengkap || '').toLowerCase().includes(q) ||
        (a.username || '').toLowerCase().includes(q);
      const matchTab =
        tabStatus === 'Semua' ||
        (tabStatus === 'Aktif' && a.status === 'aktif') ||
        (tabStatus === 'Nonaktif' && a.status !== 'aktif');
      return matchCabang && matchSearch && matchTab;
    });
  }, [pengurusList, cabangFilter, search, tabStatus]);

  const openCreateModal = () => {
    setModalMode('create');
    setEditingAccount(null);
    setFormNama('');
    setFormUsername('');
    setFormCabangId(cabangList[0] ? String(cabangList[0].id_cabang) : '');
    setFormError('');
  };

  const openEditModal = (akun) => {
    setModalMode('edit');
    setEditingAccount(akun);
    setFormNama(akun.nama_lengkap || '');
    setFormUsername(akun.username || '');
    setFormCabangId(akun.cabang_id ? String(akun.cabang_id) : '');
    setFormError('');
  };

  const closeModal = () => {
    if (submitting) return;
    setModalMode(null);
    setEditingAccount(null);
    setFormError('');
  };

  const handleSubmitForm = async (e) => {
    e.preventDefault();
    if (!formNama.trim() || !formUsername.trim() || !formCabangId) {
      setFormError('Nama lengkap, username, dan penempatan cabang wajib diisi.');
      return;
    }

    setSubmitting(true);
    setFormError('');

    const payload = {
      nama_lengkap: formNama.trim(),
      username: formUsername.trim(),
      cabang_id: Number(formCabangId),
    };

    try {
      if (modalMode === 'create') {
        const res = await createPengurusAdmin(payload);
        setCreatedInfo({
          nama: res?.data?.nama_lengkap || payload.nama_lengkap,
          username: res?.data?.username || payload.username,
          cabang: res?.data?.nama_cabang || '-',
          temporaryPassword: res?.temporary_password || '',
        });
      } else if (editingAccount) {
        await updatePengurusAdmin(editingAccount.id_user, payload);
      }
      setModalMode(null);
      setEditingAccount(null);
      await loadData();
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan data pengurus.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeactivate = async (akun) => {
    if (
      !window.confirm(
        `Nonaktifkan akun pengurus ${akun.nama_lengkap} (${akun.username})? Riwayat transaksi yang pernah dicatat tetap tersimpan.`
      )
    ) {
      return;
    }
    try {
      await deactivatePengurusAdmin(akun.id_user);
      await loadData();
    } catch (err) {
      setError(err.message || 'Gagal menonaktifkan akun pengurus.');
    }
  };

  const handleCopyPassword = async () => {
    if (!createdInfo?.temporaryPassword) return;
    try {
      await navigator.clipboard.writeText(createdInfo.temporaryPassword);
      setCopiedPwd(true);
      setTimeout(() => setCopiedPwd(false), 2000);
    } catch {
      // Abaikan jika clipboard tidak tersedia
    }
  };

  const renderPermissionCell = (val) => {
    const [type, label] = val.split(':');
    if (type === 'ok') {
      return (
        <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          {label}
        </span>
      );
    }
    if (type === 'eye') {
      return (
        <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
          <Eye className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          {label}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 text-slate-400">
        <Minus className="w-3.5 h-3.5 shrink-0" />
        {label}
      </span>
    );
  };

  if (loading && pengurusList.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat data akun pengurus...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Akun dan hak akses</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Kelola akun pengurus di {cabangList.length} cabang EcoSetor. Setiap jenis akun hanya melihat menunya sendiri.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-sm font-semibold transition-colors shadow-xs"
        >
          <UserPlus className="w-4 h-4" />
          Tambah Pengurus
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Banner Password Sementara Setelah Berhasil Tambah Pengurus */}
      {createdInfo && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <div className="font-bold text-emerald-900">
              Akun pengurus {createdInfo.nama} ({createdInfo.cabang}) berhasil dibuat
            </div>
            <p className="text-emerald-800">
              Berikan kredensial awal ini kepada pengurus (wajib ganti password saat login pertama):
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 font-mono text-slate-800">
                Username: <strong>{createdInfo.username}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 font-mono text-slate-800">
                Password sementara: <strong>{createdInfo.temporaryPassword}</strong>
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyPassword}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#237A46] text-white rounded-xl text-xs font-semibold"
            >
              {copiedPwd ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedPwd ? 'Tersalin' : 'Salin Password'}
            </button>
            <button
              type="button"
              onClick={() => setCreatedInfo(null)}
              className="px-3 py-2 bg-white border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-800"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
              <Store className="w-4 h-4" />
            </span>
            Total cabang aktif
          </div>
          <div className="text-3xl font-bold text-slate-900">
            {cabangList.filter((c) => c.status_aktif !== false).length}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            Dari total {cabangList.length} cabang terdaftar
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <UserCheck className="w-4 h-4" />
            </span>
            Pengurus aktif
          </div>
          <div className="text-3xl font-bold text-slate-900">{aktifCount}</div>
          <div className="text-xs text-slate-400 mt-1">Mencatat setoran dan tarik tunai</div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center gap-2.5 text-xs font-medium text-slate-500 mb-2">
            <span className="p-1.5 rounded-lg bg-slate-100 text-slate-600">
              <UserX className="w-4 h-4" />
            </span>
            Pengurus nonaktif
          </div>
          <div className="text-3xl font-bold text-slate-900">{nonaktifCount}</div>
          <div className="text-xs text-slate-400 mt-1">
            Tidak bisa masuk, riwayatnya tetap ada
          </div>
        </div>
      </div>

      {/* Tabel Daftar Akun */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="inline-flex bg-slate-100/80 p-1 rounded-xl self-start">
            {[
              { key: 'Semua', label: `Semua (${pengurusList.length})` },
              { key: 'Aktif', label: `Aktif (${aktifCount})` },
              { key: 'Nonaktif', label: `Nonaktif (${nonaktifCount})` },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTabStatus(t.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  tabStatus === t.key
                    ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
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

            <div className="relative w-full sm:w-56">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari nama atau username"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-700"
              />
            </div>
          </div>
        </div>

        {filteredAkun.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
            Tidak ada akun pengurus yang sesuai dengan filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                  <th className="py-3">Akun</th>
                  <th className="py-3">Peran</th>
                  <th className="py-3">Cabang</th>
                  <th className="py-3">Status</th>
                  <th className="py-3">Terakhir masuk</th>
                  <th className="py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredAkun.map((akun) => (
                  <tr key={akun.id_user} className="hover:bg-slate-50/70">
                    <td className="py-3.5 pr-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0">
                          {getInitials(akun.nama_lengkap)}
                        </div>
                        <div>
                          <div className="font-semibold text-slate-900">
                            {akun.nama_lengkap}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            Username: {akun.username}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-800 font-semibold">
                        <UserCheck className="w-3 h-3" />
                        Pengurus
                      </span>
                    </td>
                    <td className="py-3.5 text-slate-700 font-medium">
                      {akun.nama_cabang || '-'}
                    </td>
                    <td className="py-3.5">
                      {akun.status === 'aktif' ? (
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                          Aktif
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-medium">
                          Nonaktif
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 text-slate-500">
                      {formatLastLogin(akun.terakhir_login)}
                    </td>
                    <td className="py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-3 font-semibold">
                        <button
                          type="button"
                          onClick={() => openEditModal(akun)}
                          className="inline-flex items-center gap-1 text-emerald-700 hover:text-emerald-900"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Ubah
                        </button>
                        {akun.status === 'aktif' && (
                          <button
                            type="button"
                            onClick={() => handleDeactivate(akun)}
                            className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-800"
                          >
                            <Power className="w-3.5 h-3.5" />
                            Nonaktifkan
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Hak akses per jenis akun */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div>
          <h2 className="font-bold text-slate-900">Hak akses per jenis akun</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Pembagian wewenang sistem EcoSetor berdasarkan peran pengguna.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-4 rounded-l-lg">Fitur</th>
                <th className="py-3 px-4">Admin pusat</th>
                <th className="py-3 px-4">Pengurus</th>
                <th className="py-3 px-4 rounded-r-lg">Nasabah</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {HAK_AKSES_MATRIX.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-medium text-slate-800">{row.fitur}</td>
                  <td className="py-3 px-4">{renderPermissionCell(row.pusat)}</td>
                  <td className="py-3 px-4">{renderPermissionCell(row.pengurus)}</td>
                  <td className="py-3 px-4">{renderPermissionCell(row.nasabah)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1">
          <Info className="w-3.5 h-3.5 shrink-0" />
          <span>
            Akun pengurus baru otomatis dibuatkan password sementara dan wajib mengganti password saat masuk pertama kali.
          </span>
        </div>
      </div>

      {/* Modal Tambah / Ubah Pengurus */}
      {modalMode && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmitForm}
            className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <h3 className="font-bold text-lg text-slate-900">
              {modalMode === 'create' ? 'Tambah Akun Pengurus' : 'Ubah Data Pengurus'}
            </h3>

            {formError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {formError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-600 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={formNama}
                  onChange={(e) => setFormNama(e.target.value)}
                  placeholder="Contoh: Bu Ratna Wulandari"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-600 mb-1">
                  Username *
                </label>
                <input
                  type="text"
                  required
                  value={formUsername}
                  onChange={(e) => setFormUsername(e.target.value)}
                  placeholder="Contoh: ratna_krajan"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-600 mb-1">
                  Penempatan Cabang *
                </label>
                <select
                  required
                  value={formCabangId}
                  onChange={(e) => setFormCabangId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white"
                >
                  <option value="">Pilih cabang...</option>
                  {cabangList.map((c) => (
                    <option key={c.id_cabang} value={String(c.id_cabang)}>
                      {c.nama_cabang}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {modalMode === 'create' && (
              <p className="text-[11px] text-slate-400">
                Password sementara akan dibuat otomatis oleh sistem setelah akun disimpan.
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={closeModal}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-[#237A46] hover:bg-[#1B6137] disabled:opacity-60 text-white rounded-xl text-xs font-semibold"
              >
                {submitting ? 'Menyimpan...' : 'Simpan Akun'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}