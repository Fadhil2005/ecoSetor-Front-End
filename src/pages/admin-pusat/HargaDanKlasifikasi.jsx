import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Info,
  Search,
  Pencil,
  Calendar,
  CheckCircle2,
  XCircle,
  Trash2,
  Check,
  Package,
  AlertCircle,
  Power,
} from 'lucide-react';
import {
  fetchKategoriSampahAdmin,
  fetchJenisSampahAdmin,
  fetchHargaSampahAdmin,
  fetchSyaratSampahAdmin,
  createJenisSampahAdmin,
  updateJenisSampahAdmin,
  deactivateJenisSampahAdmin,
  createHargaSampahAdmin,
  updateHargaSampahAdmin,
  createSyaratSampahAdmin,
  deleteSyaratSampahAdmin,
} from '../../services/adminPusatService';
import { formatRupiah } from '../../utils/formatters';

const BADGE_COLORS = [
  'bg-emerald-50 text-emerald-700',
  'bg-amber-50 text-amber-700',
  'bg-sky-50 text-sky-700',
  'bg-violet-50 text-violet-700',
  'bg-rose-50 text-rose-700',
];

function getHargaId(h) {
  return h?.id_harga ?? h?.id_harga_sampah ?? h?.id ?? null;
}

function getSyaratId(s) {
  return s?.id_syarat ?? s?.id_syarat_sampah ?? s?.id ?? null;
}

function toDateInput(val) {
  if (!val) return new Date().toISOString().slice(0, 10);
  const str = String(val);
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return new Date().toISOString().slice(0, 10);
  return d.toISOString().slice(0, 10);
}

function formatDateIndo(val) {
  if (!val) return '-';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

function pickActiveHarga(hargaList, jenisId) {
  const rows = hargaList.filter(
    (h) => Number(h.jenis_sampah_id) === Number(jenisId)
  );
  if (rows.length === 0) return null;

  const openEnded = rows
    .filter((h) => !h.berlaku_sampai)
    .sort((a, b) => String(b.berlaku_mulai || '').localeCompare(String(a.berlaku_mulai || '')));

  if (openEnded.length > 0) return openEnded[0];

  return rows.sort((a, b) =>
    String(b.berlaku_mulai || '').localeCompare(String(a.berlaku_mulai || ''))
  )[0];
}

export default function HargaDanKlasifikasi() {
  const [kategoriList, setKategoriList] = useState([]);
  const [jenisList, setJenisList] = useState([]);
  const [hargaList, setHargaList] = useState([]);
  const [syaratList, setSyaratList] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedKategoriId, setSelectedKategoriId] = useState('all');
  const [search, setSearch] = useState('');

  // Form kanan: mode 'edit' | 'create'
  const [formMode, setFormMode] = useState('edit');
  const [editingId, setEditingId] = useState(null);

  const [formNama, setFormNama] = useState('');
  const [formKategoriId, setFormKategoriId] = useState('');
  const [formKlasifikasi, setFormKlasifikasi] = useState('');
  const [formDeskripsi, setFormDeskripsi] = useState('');
  const [formHarga, setFormHarga] = useState('');
  const [formBerlaku, setFormBerlaku] = useState(toDateInput());
  const [formStatusAktif, setFormStatusAktif] = useState(true);

  // Syarat di form: [{ id: number|null, tempId: string, deskripsi: string }]
  const [formSyaratDiterima, setFormSyaratDiterima] = useState([]);
  const [formSyaratTolak, setFormSyaratTolak] = useState([]);
  const [deletedSyaratIds, setDeletedSyaratIds] = useState([]);
  const [newSyaratInput, setNewSyaratInput] = useState('');
  const [newTolakInput, setNewTolakInput] = useState('');

  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState({ type: '', text: '' });

  const populateEditForm = useCallback((item, allHarga, allSyarat) => {
    if (!item) return;
    const activeHarga = pickActiveHarga(allHarga, item.id_jenis_sampah);
    const itemSyarat = allSyarat.filter(
      (s) => Number(s.jenis_sampah_id) === Number(item.id_jenis_sampah)
    );

    setFormMode('edit');
    setEditingId(item.id_jenis_sampah);
    setFormNama(item.nama_jenis || '');
    setFormKategoriId(String(item.kategori_id || ''));
    setFormKlasifikasi(item.klasifikasi || '');
    setFormDeskripsi(item.deskripsi || '');
    setFormHarga(activeHarga ? String(Number(activeHarga.harga_per_kg || 0)) : '');
    setFormBerlaku(
      activeHarga ? toDateInput(activeHarga.berlaku_mulai) : toDateInput()
    );
    setFormStatusAktif(item.status_aktif !== false);

    setFormSyaratDiterima(
      itemSyarat
        .filter((s) => s.jenis_syarat === 'diterima')
        .map((s) => ({
          id: getSyaratId(s),
          tempId: `db-${getSyaratId(s)}`,
          deskripsi: s.deskripsi,
        }))
    );
    setFormSyaratTolak(
      itemSyarat
        .filter((s) => s.jenis_syarat === 'tidak_diterima')
        .map((s) => ({
          id: getSyaratId(s),
          tempId: `db-${getSyaratId(s)}`,
          deskripsi: s.deskripsi,
        }))
    );
    setDeletedSyaratIds([]);
    setNewSyaratInput('');
    setNewTolakInput('');
    setFormMessage({ type: '', text: '' });
  }, []);

  const loadData = useCallback(
    async (keepJenisId = null) => {
      setLoading(true);
      setError('');
      try {
        const [katRows, jenisRows, hargaRows, syaratRows] = await Promise.all([
          fetchKategoriSampahAdmin(),
          fetchJenisSampahAdmin(),
          fetchHargaSampahAdmin(),
          fetchSyaratSampahAdmin(),
        ]);

        setKategoriList(katRows);
        setJenisList(jenisRows);
        setHargaList(hargaRows);
        setSyaratList(syaratRows);

        if (jenisRows.length > 0) {
          const target =
            (keepJenisId &&
              jenisRows.find((j) => Number(j.id_jenis_sampah) === Number(keepJenisId))) ||
            jenisRows[0];
          populateEditForm(target, hargaRows, syaratRows);
        } else {
          setFormMode('create');
          setEditingId(null);
          setFormKategoriId(katRows[0] ? String(katRows[0].id_kategori) : '');
        }
      } catch (err) {
        setError(err.message || 'Gagal memuat data harga dan klasifikasi sampah.');
      } finally {
        setLoading(false);
      }
    },
    [populateEditForm]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Gabungkan tiap jenis dengan harga aktif & syaratnya
  const enrichedJenis = useMemo(() => {
    return jenisList.map((j) => {
      const activeHarga = pickActiveHarga(hargaList, j.id_jenis_sampah);
      const syaratDiterima = syaratList
        .filter(
          (s) =>
            Number(s.jenis_sampah_id) === Number(j.id_jenis_sampah) &&
            s.jenis_syarat === 'diterima'
        )
        .map((s) => s.deskripsi);

      return {
        ...j,
        activeHarga,
        hargaPerKg: activeHarga ? Number(activeHarga.harga_per_kg || 0) : 0,
        berlakuMulai: activeHarga?.berlaku_mulai || null,
        syaratDiterima,
      };
    });
  }, [jenisList, hargaList, syaratList]);

  // Nilai klasifikasi unik yang sudah ada di DB (aman untuk ENUM PostgreSQL)
  const klasifikasiOptions = useMemo(() => {
    const set = new Set();
    jenisList.forEach((j) => {
      if (j.klasifikasi) set.add(j.klasifikasi);
    });
    return Array.from(set);
  }, [jenisList]);

  // Ringkasan per kategori untuk kartu atas
  const kategoriCards = useMemo(() => {
    return kategoriList.map((kat, idx) => {
      const members = enrichedJenis.filter(
        (j) => Number(j.kategori_id) === Number(kat.id_kategori)
      );
      const aktifMembers = members.filter((j) => j.status_aktif !== false);
      const prices = aktifMembers
        .map((j) => j.hargaPerKg)
        .filter((p) => p > 0);
      const minHarga = prices.length > 0 ? Math.min(...prices) : 0;
      const maxHarga = prices.length > 0 ? Math.max(...prices) : 0;

      let rangeHarga = 'Belum ada harga';
      if (minHarga > 0 && minHarga === maxHarga) {
        rangeHarga = formatRupiah(minHarga);
      } else if (minHarga > 0 && maxHarga > minHarga) {
        rangeHarga = `${formatRupiah(minHarga)} – ${formatRupiah(maxHarga)}`;
      }

      return {
        id: kat.id_kategori,
        nama: kat.nama_kategori,
        total: members.length,
        jumlahAktif: aktifMembers.length,
        rangeHarga,
        warnaBadge: BADGE_COLORS[idx % BADGE_COLORS.length],
      };
    });
  }, [kategoriList, enrichedJenis]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedJenis.filter((it) => {
      const matchKat =
        selectedKategoriId === 'all' ||
        Number(it.kategori_id) === Number(selectedKategoriId);
      const matchSearch =
        !q ||
        (it.nama_jenis || '').toLowerCase().includes(q) ||
        (it.nama_kategori || '').toLowerCase().includes(q) ||
        (it.klasifikasi || '').toLowerCase().includes(q);
      return matchKat && matchSearch;
    });
  }, [enrichedJenis, selectedKategoriId, search]);

  const totalAktif = useMemo(
    () => jenisList.filter((j) => j.status_aktif !== false).length,
    [jenisList]
  );

  const nonaktifNames = useMemo(
    () =>
      jenisList
        .filter((j) => j.status_aktif === false)
        .map((j) => j.nama_jenis),
    [jenisList]
  );

  const handleStartCreate = () => {
    setFormMode('create');
    setEditingId(null);
    setFormNama('');
    setFormKategoriId(
      selectedKategoriId !== 'all'
        ? String(selectedKategoriId)
        : kategoriList[0]
          ? String(kategoriList[0].id_kategori)
          : ''
    );
    setFormKlasifikasi('');
    setFormDeskripsi('');
    setFormHarga('');
    setFormBerlaku(toDateInput());
    setFormStatusAktif(true);
    setFormSyaratDiterima([]);
    setFormSyaratTolak([]);
    setDeletedSyaratIds([]);
    setNewSyaratInput('');
    setNewTolakInput('');
    setFormMessage({ type: '', text: '' });
  };

  const handleAddSyarat = (tipe) => {
    const raw = tipe === 'diterima' ? newSyaratInput : newTolakInput;
    const text = raw.trim();
    if (!text) return;

    const entry = {
      id: null,
      tempId: `new-${Date.now()}-${Math.random()}`,
      deskripsi: text,
    };

    if (tipe === 'diterima') {
      setFormSyaratDiterima((prev) => [...prev, entry]);
      setNewSyaratInput('');
    } else {
      setFormSyaratTolak((prev) => [...prev, entry]);
      setNewTolakInput('');
    }
  };

  const handleRemoveSyarat = (tipe, item) => {
    if (item.id) {
      setDeletedSyaratIds((prev) => [...prev, item.id]);
    }
    if (tipe === 'diterima') {
      setFormSyaratDiterima((prev) => prev.filter((x) => x.tempId !== item.tempId));
    } else {
      setFormSyaratTolak((prev) => prev.filter((x) => x.tempId !== item.tempId));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formNama.trim() || !formKategoriId) {
      setFormMessage({
        type: 'error',
        text: 'Kategori dan nama jenis sampah wajib diisi.',
      });
      return;
    }

    const numericHarga = Number(formHarga);
    if (formHarga !== '' && (!Number.isFinite(numericHarga) || numericHarga <= 0)) {
      setFormMessage({
        type: 'error',
        text: 'Harga per kg harus lebih besar dari 0.',
      });
      return;
    }

    setSaving(true);
    setFormMessage({ type: '', text: '' });

    try {
      let targetJenisId = editingId;

      const jenisPayload = {
        kategori_id: Number(formKategoriId),
        nama_jenis: formNama.trim(),
        klasifikasi: formKlasifikasi || null,
        deskripsi: formDeskripsi.trim() || null,
        ...(formMode === 'edit' ? { status_aktif: formStatusAktif } : {}),
      };

      // 1. Simpan jenis sampah
      if (formMode === 'create') {
        const created = await createJenisSampahAdmin(jenisPayload);
        targetJenisId = created?.data?.id_jenis_sampah;
      } else {
        await updateJenisSampahAdmin(editingId, jenisPayload);
      }

      // 2. Simpan / perbarui harga sampah jika diisi
      if (targetJenisId && numericHarga > 0 && formBerlaku) {
        const existingHarga =
          formMode === 'edit' ? pickActiveHarga(hargaList, targetJenisId) : null;

        if (!existingHarga) {
          await createHargaSampahAdmin({
            jenis_sampah_id: targetJenisId,
            harga_per_kg: numericHarga,
            berlaku_mulai: formBerlaku,
          });
        } else {
          const oldPrice = Number(existingHarga.harga_per_kg || 0);
          const oldStart = toDateInput(existingHarga.berlaku_mulai);
          const existingHargaId = getHargaId(existingHarga);

          if (formBerlaku > oldStart) {
            // Tanggal mulai baru lebih besar -> buat riwayat harga baru & tutup yang lama
            await createHargaSampahAdmin({
              jenis_sampah_id: targetJenisId,
              harga_per_kg: numericHarga,
              berlaku_mulai: formBerlaku,
            });
          } else if (
            existingHargaId &&
            (numericHarga !== oldPrice || formBerlaku !== oldStart)
          ) {
            // Tanggal sama/lebih awal -> perbarui record harga aktif saat ini
            await updateHargaSampahAdmin(existingHargaId, {
              harga_per_kg: numericHarga,
              berlaku_mulai: formBerlaku,
              berlaku_sampai: existingHarga.berlaku_sampai || null,
            });
          }
        }
      }

      // 3. Sinkronkan syarat sampah (hapus yang dibuang, buat yang baru)
      if (deletedSyaratIds.length > 0) {
        await Promise.all(deletedSyaratIds.map((sid) => deleteSyaratSampahAdmin(sid)));
      }

      if (targetJenisId) {
        const newSyaratPayloads = [
          ...formSyaratDiterima
            .filter((s) => !s.id && s.deskripsi.trim())
            .map((s) => ({
              jenis_sampah_id: targetJenisId,
              jenis_syarat: 'diterima',
              deskripsi: s.deskripsi.trim(),
            })),
          ...formSyaratTolak
            .filter((s) => !s.id && s.deskripsi.trim())
            .map((s) => ({
              jenis_sampah_id: targetJenisId,
              jenis_syarat: 'tidak_diterima',
              deskripsi: s.deskripsi.trim(),
            })),
        ];

        if (newSyaratPayloads.length > 0) {
          await Promise.all(
            newSyaratPayloads.map((p) => createSyaratSampahAdmin(p))
          );
        }
      }

      await loadData(targetJenisId);
      setFormMessage({
        type: 'success',
        text:
          formMode === 'create'
            ? 'Jenis sampah baru beserta harga dan syaratnya berhasil ditambahkan.'
            : 'Perubahan harga dan klasifikasi berhasil disimpan.',
      });
    } catch (err) {
      setFormMessage({
        type: 'error',
        text: err.message || 'Gagal menyimpan perubahan.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!editingId) return;
    if (
      !window.confirm(
        `Nonaktifkan jenis sampah "${formNama}"? Pengurus tidak bisa memilihnya untuk setoran baru.`
      )
    ) {
      return;
    }

    setSaving(true);
    setFormMessage({ type: '', text: '' });
    try {
      await deactivateJenisSampahAdmin(editingId);
      await loadData(editingId);
      setFormMessage({
        type: 'success',
        text: 'Jenis sampah berhasil dinonaktifkan.',
      });
    } catch (err) {
      setFormMessage({
        type: 'error',
        text: err.message || 'Gagal menonaktifkan jenis sampah.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading && jenisList.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat data harga dan klasifikasi sampah...
      </div>
    );
  }

  if (error && jenisList.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-red-200 p-6 text-center space-y-3">
        <p className="text-sm text-red-600 font-medium">{error}</p>
        <button
          type="button"
          onClick={() => loadData()}
          className="px-4 py-2 rounded-xl bg-[#123721] text-white text-xs font-semibold"
        >
          Muat ulang
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Harga dan klasifikasi sampah</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {totalAktif} jenis aktif dalam {kategoriList.length} kategori, berlaku di semua cabang. Dipakai otomatis saat pengurus mencatat setoran.
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-sm font-semibold transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Tambah Jenis Sampah
        </button>
      </div>

      {/* Warning Banner */}
      <div className="bg-[#FFFBEB] border border-amber-200/80 rounded-2xl px-4 py-3.5 flex items-center gap-3 text-xs text-slate-700">
        <Info className="w-4 h-4 text-amber-600 shrink-0" />
        <span>
          <strong>Harga dan syarat baru berlaku untuk setoran berikutnya di semua cabang.</strong> Nilai setoran yang sudah tersimpan tidak berubah.
        </span>
      </div>

      {/* Kategori Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kategoriCards.map((kat) => {
          const isSelected = Number(selectedKategoriId) === Number(kat.id);
          return (
            <button
              key={kat.id}
              type="button"
              onClick={() =>
                setSelectedKategoriId(isSelected ? 'all' : String(kat.id))
              }
              className={`text-left bg-white rounded-2xl p-4 border transition-all ${
                isSelected
                  ? 'border-[#237A46] ring-2 ring-emerald-600/15'
                  : 'border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${kat.warnaBadge}`}
                >
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900">{kat.nama}</div>
                  <div className="text-[11px] text-slate-400">
                    {kat.jumlahAktif} jenis aktif
                  </div>
                </div>
              </div>
              <div className="text-xs text-slate-500">
                <span className="font-bold text-slate-800">{kat.rangeHarga}</span>
                {kat.rangeHarga !== 'Belum ada harga' && ' per kg'}
              </div>
            </button>
          );
        })}
      </div>

      {/* Split Layout: Left Table + Right Edit/Create Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex flex-wrap bg-slate-100/80 p-1 rounded-xl self-start gap-0.5">
              <button
                type="button"
                onClick={() => setSelectedKategoriId('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedKategoriId === 'all'
                    ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Semua ({jenisList.length})
              </button>
              {kategoriCards.map((k) => (
                <button
                  key={k.id}
                  type="button"
                  onClick={() => setSelectedKategoriId(String(k.id))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    Number(selectedKategoriId) === Number(k.id)
                      ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {k.nama} ({k.total})
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-52">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari jenis sampah"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
              Tidak ada jenis sampah yang cocok dengan filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                    <th className="py-3">Jenis sampah</th>
                    <th className="py-3">Harga per kg</th>
                    <th className="py-3">Syarat diterima</th>
                    <th className="py-3">Status</th>
                    <th className="py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredItems.map((item) => {
                    const isEditing =
                      formMode === 'edit' &&
                      Number(item.id_jenis_sampah) === Number(editingId);
                    return (
                      <tr
                        key={item.id_jenis_sampah}
                        className={isEditing ? 'bg-emerald-50/40' : 'hover:bg-slate-50/70'}
                      >
                        <td className="py-3.5 pr-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                              <Package className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">
                                {item.nama_jenis}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {item.nama_kategori}
                                {item.klasifikasi ? ` · ${item.klasifikasi}` : ''}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 whitespace-nowrap">
                          <div className="font-bold text-slate-900">
                            {item.hargaPerKg > 0 ? formatRupiah(item.hargaPerKg) : '-'}
                          </div>
                          {item.berlakuMulai && (
                            <div className="text-[10px] text-slate-400">
                              Sejak {formatDateIndo(item.berlakuMulai)}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5">
                          <div className="flex flex-wrap gap-1 max-w-[220px]">
                            {item.syaratDiterima.length > 0 ? (
                              item.syaratDiterima.slice(0, 3).map((tag, i) => (
                                <span
                                  key={i}
                                  className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px]"
                                >
                                  {tag}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400 text-[11px]">Belum diatur</span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 whitespace-nowrap">
                          {item.status_aktif !== false ? (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                              Aktif
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 font-medium">
                              Nonaktif
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() =>
                              populateEditForm(item, hargaList, syaratList)
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                              isEditing
                                ? 'border-emerald-300 bg-white text-emerald-800'
                                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            <Pencil className="w-3 h-3" />
                            {isEditing ? 'Sedang diubah' : 'Ubah'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {nonaktifNames.length > 0 && (
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-2">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>Jenis nonaktif saat ini: {nonaktifNames.join(', ')}.</span>
            </div>
          )}
        </div>

        {/* Right Form Card (Edit / Create) */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4"
        >
          <div>
            <h2 className="font-bold text-base text-slate-900">
              {formMode === 'create'
                ? 'Tambah jenis sampah baru'
                : `Ubah ${formNama || 'jenis sampah'}`}
            </h2>
            <p className="text-xs text-slate-400">
              Tampil di katalog harga nasabah dan form setoran pengurus.
            </p>
          </div>

          {formMessage.text && (
            <div
              className={`p-3 rounded-xl text-xs font-medium flex items-center gap-2 ${
                formMessage.type === 'error'
                  ? 'bg-red-50 border border-red-200 text-red-700'
                  : 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              }`}
            >
              {formMessage.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <Check className="w-4 h-4 shrink-0" />
              )}
              <span>{formMessage.text}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Nama jenis *
            </label>
            <input
              type="text"
              required
              value={formNama}
              onChange={(e) => setFormNama(e.target.value)}
              placeholder="Contoh: Botol PET Bening"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Kategori *
              </label>
              <select
                required
                value={formKategoriId}
                onChange={(e) => setFormKategoriId(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium bg-white"
              >
                <option value="">Pilih...</option>
                {kategoriList.map((k) => (
                  <option key={k.id_kategori} value={String(k.id_kategori)}>
                    {k.nama_kategori}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Harga per kg
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
                  Rp
                </span>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={formHarga}
                  onChange={(e) => setFormHarga(e.target.value)}
                  placeholder="3500"
                  className="w-full pl-8 pr-3 py-2 border border-emerald-400 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>
            </div>
          </div>

          {klasifikasiOptions.length > 0 && (
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Klasifikasi
              </label>
              <select
                value={formKlasifikasi}
                onChange={(e) => setFormKlasifikasi(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium bg-white"
              >
                <option value="">— Tanpa klasifikasi —</option>
                {klasifikasiOptions.map((kl) => (
                  <option key={kl} value={kl}>
                    {kl}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Berlaku mulai
            </label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={formBerlaku}
                onChange={(e) => setFormBerlaku(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Pilih tanggal lebih baru dari harga sebelumnya untuk mencatat riwayat harga baru.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Deskripsi singkat
            </label>
            <textarea
              rows={2}
              value={formDeskripsi}
              onChange={(e) => setFormDeskripsi(e.target.value)}
              placeholder="Catatan singkat jenis sampah (opsional)"
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-700"
            />
          </div>

          {/* Syarat diterima */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-600">
              Syarat diterima
            </label>
            {formSyaratDiterima.map((s) => (
              <div
                key={s.tempId}
                className="flex items-start justify-between gap-2 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{s.deskripsi}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveSyarat('diterima', s)}
                  className="text-rose-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newSyaratInput}
                onChange={(e) => setNewSyaratInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSyarat('diterima');
                  }
                }}
                placeholder="Tambah syarat diterima..."
                className="flex-1 px-3 py-1.5 border border-slate-200 rounded-xl text-xs"
              />
              <button
                type="button"
                onClick={() => handleAddSyarat('diterima')}
                className="px-2.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Tidak diterima */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-600">
              Tidak diterima
            </label>
            {formSyaratTolak.map((t) => (
              <div
                key={t.tempId}
                className="flex items-start justify-between gap-2 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700"
              >
                <div className="flex items-start gap-2">
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{t.deskripsi}</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveSyarat('tidak_diterima', t)}
                  className="text-rose-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <div className="flex gap-1.5">
              <input
                type="text"
                value={newTolakInput}
                onChange={(e) => setNewTolakInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSyarat('tidak_diterima');
                  }
                }}
                placeholder="Tambah syarat tidak diterima..."
                className="flex-1 px-3 py-1.5 border border-slate-200 rounded-xl text-xs"
              />
              <button
                type="button"
                onClick={() => handleAddSyarat('tidak_diterima')}
                className="px-2.5 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-xl text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {formMode === 'edit' && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <div>
                <div className="text-xs font-semibold text-slate-800">Status jenis sampah</div>
                <div className="text-[11px] text-slate-500">
                  {formStatusAktif ? 'Aktif untuk setoran' : 'Nonaktif'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFormStatusAktif((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  formStatusAktif
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {formStatusAktif ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 bg-[#237A46] hover:bg-[#1B6137] disabled:opacity-60 text-white rounded-xl text-xs font-semibold"
            >
              <Check className="w-4 h-4" />
              {saving
                ? 'Menyimpan...'
                : formMode === 'create'
                  ? 'Simpan Jenis Baru'
                  : 'Simpan Perubahan'}
            </button>

            {formMode === 'create' && jenisList.length > 0 && (
              <button
                type="button"
                onClick={() => populateEditForm(jenisList[0], hargaList, syaratList)}
                className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
            )}

            {formMode === 'edit' && formStatusAktif && (
              <button
                type="button"
                disabled={saving}
                onClick={handleDeactivate}
                className="inline-flex items-center gap-1 px-3 py-2.5 border border-rose-200 text-rose-700 hover:bg-rose-50 rounded-xl text-xs font-semibold"
              >
                <Power className="w-3.5 h-3.5" />
                Nonaktifkan
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}