import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Plus,
  Store,
  Pencil,
  MapPin,
  Phone,
  Check,
  LocateFixed,
  AlertCircle,
  Power,
} from 'lucide-react';
import {
  fetchCabangAdmin,
  fetchPengurusAdmin,
  createCabangAdmin,
  updateCabangAdmin,
  deactivateCabangAdmin,
} from '../../services/adminPusatService';

const DEFAULT_COORDS = [-7.561, 110.826];

function parseCoords(lat, lng) {
  const nLat = Number(lat);
  const nLng = Number(lng);
  if (
    lat !== null &&
    lat !== undefined &&
    lng !== null &&
    lng !== undefined &&
    Number.isFinite(nLat) &&
    Number.isFinite(nLng) &&
    (nLat !== 0 || nLng !== 0)
  ) {
    return [nLat, nLng];
  }
  return null;
}

export default function Cabang() {
  const [cabangData, setCabangData] = useState([]);
  const [pengurusList, setPengurusList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // mode: 'edit' | 'create'
  const [formMode, setFormMode] = useState('edit');
  const [editingId, setEditingId] = useState(null);

  const [nama, setNama] = useState('');
  const [alamat, setAlamat] = useState('');
  const [telepon, setTelepon] = useState('');
  const [statusAktif, setStatusAktif] = useState(true);
  const [coords, setCoords] = useState(DEFAULT_COORDS);

  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState({ type: '', text: '' });

  const miniMapRef = useRef(null);
  const overviewMapRef = useRef(null);
  const miniMapInstance = useRef(null);
  const overviewMapInstance = useRef(null);
  const markerRef = useRef(null);

  const fillFormFromCabang = useCallback((cab) => {
    if (!cab) return;
    setFormMode('edit');
    setEditingId(cab.id_cabang);
    setNama(cab.nama_cabang || '');
    setAlamat(cab.alamat || '');
    setTelepon(cab.nomor_telepon || '');
    setStatusAktif(cab.status_aktif !== false);
    setCoords(parseCoords(cab.latitude, cab.longitude) || DEFAULT_COORDS);
    setFormMessage({ type: '', text: '' });
  }, []);

  const loadData = useCallback(
    async (keepId = null) => {
      setLoading(true);
      setError('');
      try {
        const [cabangRows, pengurusRows] = await Promise.all([
          fetchCabangAdmin(),
          fetchPengurusAdmin().catch(() => []),
        ]);
        setCabangData(cabangRows);
        setPengurusList(pengurusRows);

        if (cabangRows.length > 0) {
          const target =
            (keepId && cabangRows.find((c) => c.id_cabang === keepId)) ||
            cabangRows[0];
          fillFormFromCabang(target);
        } else {
          setFormMode('create');
          setEditingId(null);
          setNama('');
          setAlamat('');
          setTelepon('');
          setStatusAktif(true);
          setCoords(DEFAULT_COORDS);
        }
      } catch (err) {
        setError(err.message || 'Gagal memuat data cabang.');
      } finally {
        setLoading(false);
      }
    },
    [fillFormFromCabang]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  const pengurusByCabang = useMemo(() => {
    const map = new Map();
    pengurusList.forEach((p) => {
      if (!p.cabang_id || p.status === 'nonaktif') return;
      const list = map.get(p.cabang_id) || [];
      list.push(p.nama_lengkap);
      map.set(p.cabang_id, list);
    });
    return map;
  }, [pengurusList]);

  const handleStartCreate = () => {
    setFormMode('create');
    setEditingId(null);
    setNama('');
    setAlamat('');
    setTelepon('');
    setStatusAktif(true);
    setCoords(DEFAULT_COORDS);
    setFormMessage({ type: '', text: '' });
  };

  // Init Overview Map (Semua cabang di peta)
  useEffect(() => {
    if (loading || !overviewMapRef.current) return;

    if (overviewMapInstance.current) {
      overviewMapInstance.current.remove();
      overviewMapInstance.current = null;
    }

    const validMarkers = cabangData
      .map((cab) => ({
        cab,
        pos: parseCoords(cab.latitude, cab.longitude),
      }))
      .filter((item) => Boolean(item.pos));

    const center = validMarkers.length > 0 ? validMarkers[0].pos : DEFAULT_COORDS;

    const map = L.map(overviewMapRef.current, {
      center,
      zoom: 13,
      zoomControl: false,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    validMarkers.forEach(({ cab, pos }) => {
      const bg = cab.status_aktif !== false ? '#164A2C' : '#64748B';
      const icon = L.divIcon({
        className: 'custom-pin',
        html: `<div style="background:${bg};color:white;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);border:2px solid white;">${cab.nama_cabang}</div>`,
        iconSize: [120, 28],
        iconAnchor: [60, 14],
      });
      L.marker(pos, { icon }).addTo(map);
    });

    if (validMarkers.length > 1) {
      const bounds = L.latLngBounds(validMarkers.map((m) => m.pos));
      map.fitBounds(bounds, { padding: [36, 36] });
    }

    overviewMapInstance.current = map;
    return () => {
      map.remove();
      overviewMapInstance.current = null;
    };
  }, [cabangData, loading]);

  // Init Mini Draggable Map once after load
  useEffect(() => {
    if (loading || !miniMapRef.current) return;

    if (!miniMapInstance.current) {
      const map = L.map(miniMapRef.current, {
        center: coords,
        zoom: 15,
      });

      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      const pinIcon = L.divIcon({
        className: 'edit-pin',
        html: `<div style="width:28px;height:28px;border-radius:999px;background:#164A2C;border:3px solid white;box-shadow:0 3px 8px rgba(0,0,0,0.3);"></div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      const marker = L.marker(coords, { draggable: true, icon: pinIcon }).addTo(map);
      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        setCoords([Number(pos.lat.toFixed(6)), Number(pos.lng.toFixed(6))]);
      });

      map.on('click', (e) => {
        const next = [Number(e.latlng.lat.toFixed(6)), Number(e.latlng.lng.toFixed(6))];
        marker.setLatLng(next);
        setCoords(next);
      });

      miniMapInstance.current = map;
      markerRef.current = marker;
    } else {
      miniMapInstance.current.setView(coords, 15);
      if (markerRef.current) {
        markerRef.current.setLatLng(coords);
      }
    }
  }, [coords, loading]);

  // Cleanup miniMap on unmount
  useEffect(() => {
    return () => {
      if (miniMapInstance.current) {
        miniMapInstance.current.remove();
        miniMapInstance.current = null;
        markerRef.current = null;
      }
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!nama.trim()) {
      setFormMessage({ type: 'error', text: 'Nama cabang wajib diisi.' });
      return;
    }

    setSaving(true);
    setFormMessage({ type: '', text: '' });

    const payload = {
      nama_cabang: nama.trim(),
      alamat: alamat.trim() || null,
      latitude: Number(coords[0]),
      longitude: Number(coords[1]),
      nomor_telepon: telepon.trim() || null,
      ...(formMode === 'edit' ? { status_aktif: statusAktif } : {}),
    };

    try {
      let savedId = editingId;
      if (formMode === 'create') {
        const res = await createCabangAdmin(payload);
        savedId = res?.data?.id_cabang || null;
        setFormMessage({ type: 'success', text: 'Cabang baru berhasil ditambahkan.' });
      } else {
        await updateCabangAdmin(editingId, payload);
        setFormMessage({ type: 'success', text: 'Perubahan data cabang berhasil disimpan.' });
      }
      await loadData(savedId);
    } catch (err) {
      setFormMessage({
        type: 'error',
        text: err.message || 'Gagal menyimpan data cabang.',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!editingId) return;
    if (!window.confirm(`Nonaktifkan ${nama}? Cabang nonaktif tidak muncul di lokasi aktif.`)) {
      return;
    }
    setSaving(true);
    setFormMessage({ type: '', text: '' });
    try {
      await deactivateCabangAdmin(editingId);
      await loadData(editingId);
      setFormMessage({ type: 'success', text: 'Cabang berhasil dinonaktifkan.' });
    } catch (err) {
      setFormMessage({
        type: 'error',
        text: err.message || 'Gagal menonaktifkan cabang.',
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading && cabangData.length === 0) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat daftar cabang EcoSetor...
      </div>
    );
  }

  if (error && cabangData.length === 0) {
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
          <h1 className="text-2xl font-bold text-slate-900">Cabang</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {cabangData.length} cabang EcoSetor. Lokasi, nomor telepon, dan pengurus cabangnya.
          </p>
        </div>

        <button
          type="button"
          onClick={handleStartCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-sm font-semibold transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" />
          Tambah Cabang
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-2xl px-4 py-3.5 flex items-center gap-3 text-xs text-slate-700">
        <Store className="w-4 h-4 text-emerald-700 shrink-0" />
        <span>
          Lokasi dan koordinat di halaman ini tampil di peta nasabah dan halaman lokasi publik.
        </span>
      </div>

      {/* Main Split Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Table + Map */}
        <div className="lg:col-span-7 space-y-6">
          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs overflow-x-auto">
            {cabangData.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-400">
                Belum ada cabang terdaftar. Tambahkan cabang pertama lewat formulir di sebelah kanan.
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                    <th className="py-2.5">Cabang</th>
                    <th className="py-2.5">Kontak & Pengurus</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {cabangData.map((cab) => {
                    const isEditing =
                      formMode === 'edit' && cab.id_cabang === editingId;
                    const daftarPengurus = pengurusByCabang.get(cab.id_cabang) || [];
                    return (
                      <tr
                        key={cab.id_cabang}
                        className={isEditing ? 'bg-emerald-50/40' : 'hover:bg-slate-50/70'}
                      >
                        <td className="py-3.5 pr-3 max-w-[180px]">
                          <div className="font-semibold text-slate-900">{cab.nama_cabang}</div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            {cab.alamat || 'Alamat belum diisi'}
                          </div>
                        </td>
                        <td className="py-3.5 pr-3">
                          <div className="font-medium text-slate-800">
                            {cab.nomor_telepon || '-'}
                          </div>
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Pengurus:{' '}
                            {daftarPengurus.length > 0
                              ? daftarPengurus.join(', ')
                              : 'Belum ada'}
                          </div>
                        </td>
                        <td className="py-3.5 whitespace-nowrap">
                          {cab.status_aktif !== false ? (
                            <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                              Aktif
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-medium">
                              Nonaktif
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => fillFormFromCabang(cab)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold ${
                              isEditing
                                ? 'border border-emerald-300 bg-white text-emerald-800'
                                : 'text-emerald-700 hover:bg-emerald-50'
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
            )}
          </div>

          {/* Semua cabang di peta */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-3">
            <div>
              <h2 className="font-bold text-slate-900">Semua cabang di peta</h2>
              <p className="text-xs text-slate-400">
                Tampilan yang sama dilihat nasabah di halaman Lokasi.
              </p>
            </div>
            <div
              ref={overviewMapRef}
              className="w-full h-64 rounded-xl overflow-hidden border border-slate-200 z-0"
            />
          </div>
        </div>

        {/* Right Form Card (Edit / Create) */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4"
        >
          <div>
            <h2 className="font-bold text-base text-slate-900">
              {formMode === 'create' ? 'Tambah cabang baru' : `Ubah ${nama || 'cabang'}`}
            </h2>
            <p className="text-xs text-slate-400">
              Perubahan langsung tersimpan ke database dan tampil di peta.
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
              Nama cabang *
            </label>
            <input
              type="text"
              required
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: Cabang Krajan"
              className="w-full px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Alamat</label>
            <div className="relative">
              <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Jl. Melati No. 12, Dusun Krajan"
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">
              Titik lokasi (Latitude / Longitude)
            </label>
            <div className="relative">
              <div className="absolute top-2.5 left-2.5 z-[400] bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-lg shadow-xs border border-slate-200 text-[11px] font-medium text-slate-700 inline-flex items-center gap-1.5 pointer-events-none">
                <LocateFixed className="w-3.5 h-3.5 text-emerald-700" />
                Klik peta atau geser pin
              </div>
              <div
                ref={miniMapRef}
                className="w-full h-44 rounded-xl overflow-hidden border border-slate-200 z-0"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <input
                type="number"
                step="0.000001"
                value={coords[0]}
                onChange={(e) =>
                  setCoords([Number(e.target.value) || 0, coords[1]])
                }
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-[11px] font-mono text-slate-700"
                placeholder="Latitude"
              />
              <input
                type="number"
                step="0.000001"
                value={coords[1]}
                onChange={(e) =>
                  setCoords([coords[0], Number(e.target.value) || 0])
                }
                className="px-3 py-1.5 border border-slate-200 rounded-lg text-[11px] font-mono text-slate-700"
                placeholder="Longitude"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Nomor telepon cabang
            </label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={telepon}
                onChange={(e) => setTelepon(e.target.value)}
                placeholder="0812-3456-7890"
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-medium"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Dipakai tombol Telepon Pengurus di peta nasabah.
            </p>
          </div>

          {formMode === 'edit' && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200/80">
              <div>
                <div className="text-xs font-semibold text-slate-800">Status operasional</div>
                <div className="text-[11px] text-slate-500">
                  {statusAktif ? 'Cabang aktif beroperasi' : 'Cabang sedang dinonaktifkan'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setStatusAktif((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  statusAktif
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {statusAktif ? 'Aktif' : 'Nonaktif'}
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
                  ? 'Simpan Cabang Baru'
                  : 'Simpan Perubahan'}
            </button>

            {formMode === 'create' && cabangData.length > 0 && (
              <button
                type="button"
                onClick={() => fillFormFromCabang(cabangData[0])}
                className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>
            )}

            {formMode === 'edit' && statusAktif && (
              <button
                type="button"
                disabled={saving}
                onClick={handleDeactivate}
                title="Nonaktifkan cabang"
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