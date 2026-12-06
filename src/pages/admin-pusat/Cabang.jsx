import React, { useState, useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Plus,
  Store,
  Pencil,
  MapPin,
  Clock,
  Phone,
  Check,
  LocateFixed,
} from 'lucide-react';
import { CABANG_LIST } from '../../mocks/adminPusatMock';

const HARI_LIST = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

export default function Cabang() {
  const [cabangData, setCabangData] = useState(CABANG_LIST);
  const [editingId, setEditingId] = useState('krajan');

  const activeCabang = cabangData.find((c) => c.id === editingId) || cabangData[0];

  const [nama, setNama] = useState(activeCabang.nama);
  const [alamat, setAlamat] = useState(activeCabang.alamat);
  const [hariBuka, setHariBuka] = useState(activeCabang.hariBuka);
  const [jamBuka, setJamBuka] = useState(activeCabang.jamBuka);
  const [jamTutup, setJamTutup] = useState(activeCabang.jamTutup);
  const [telepon, setTelepon] = useState(activeCabang.telepon);
  const [coords, setCoords] = useState([activeCabang.lat, activeCabang.lng]);

  const miniMapRef = useRef(null);
  const overviewMapRef = useRef(null);
  const miniMapInstance = useRef(null);
  const overviewMapInstance = useRef(null);
  const markerRef = useRef(null);

  const handleSelectCabang = (cab) => {
    setEditingId(cab.id);
    setNama(cab.nama);
    setAlamat(cab.alamat);
    setHariBuka([...cab.hariBuka]);
    setJamBuka(cab.jamBuka);
    setJamTutup(cab.jamTutup);
    setTelepon(cab.telepon);
    setCoords([cab.lat, cab.lng]);
  };

  const toggleHari = (hari) => {
    setHariBuka((prev) =>
      prev.includes(hari) ? prev.filter((h) => h !== hari) : [...prev, hari]
    );
  };

  // Init Overview Map (Semua cabang di peta)
  useEffect(() => {
    if (!overviewMapRef.current || overviewMapInstance.current) return;

    const map = L.map(overviewMapRef.current, {
      center: [-7.561, 110.826],
      zoom: 14,
      zoomControl: false,
    });

       L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);

    cabangData.forEach((cab) => {
      const icon = L.divIcon({
        className: 'custom-pin',
        html: `<div style="background:#164A2C;color:white;padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);border:2px solid white;">${cab.nama}</div>`,
        iconSize: [120, 28],
        iconAnchor: [60, 14],
      });
      L.marker([cab.lat, cab.lng], { icon }).addTo(map);
    });

    overviewMapInstance.current = map;
    return () => {
      map.remove();
      overviewMapInstance.current = null;
    };
  }, [cabangData]);

  // Init & Update Mini Draggable Map
  useEffect(() => {
    if (!miniMapRef.current) return;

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
        setCoords([pos.lat, pos.lng]);
      });

      miniMapInstance.current = map;
      markerRef.current = marker;
    } else {
      miniMapInstance.current.setView(coords, 15);
      if (markerRef.current) {
        markerRef.current.setLatLng(coords);
      }
    }
  }, [coords]);

  const handleSave = (e) => {
    e.preventDefault();
    setCabangData((prev) =>
      prev.map((c) =>
        c.id === editingId
          ? {
              ...c,
              nama,
              alamat,
              hariBuka,
              jamBuka,
              jamTutup,
              telepon,
              lat: coords[0],
              lng: coords[1],
              jadwalTeks: `${hariBuka.join(' dan ')}, ${jamBuka} sampai ${jamTutup}`,
            }
          : c
      )
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Cabang</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            4 cabang EcoSetor. Lokasi, jadwal, dan admin cabangnya.
          </p>
        </div>

        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-sm font-semibold transition-colors shadow-xs">
          <Plus className="w-4 h-4" />
          Tambah Cabang
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-2xl px-4 py-3.5 flex items-center gap-3 text-xs text-slate-700">
        <Store className="w-4 h-4 text-emerald-700 shrink-0" />
        <span>
          Lokasi dan jadwal di halaman ini tampil di peta nasabah dan halaman lokasi publik. Admin cabang boleh mengubah jadwal cabangnya sendiri.
        </span>
      </div>

      {/* Main Split Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Table + Map */}
        <div className="lg:col-span-7 space-y-6">
          {/* Table */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                  <th className="py-2.5">Cabang</th>
                  <th className="py-2.5">Jadwal dan pengurus</th>
                  <th className="py-2.5">Hari ini</th>
                  <th className="py-2.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {cabangData.map((cab) => {
                  const isEditing = cab.id === editingId;
                  return (
                    <tr
                      key={cab.id}
                      className={isEditing ? 'bg-emerald-50/40' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-3.5 pr-3 max-w-[160px]">
                        <div className="font-semibold text-slate-900">{cab.nama}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{cab.alamat}</div>
                      </td>
                      <td className="py-3.5 pr-3">
                        <div className="font-medium text-slate-800">{cab.jadwalTeks}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Admin: {cab.adminNama}. Pengurus: {cab.pengurusNama}
                        </div>
                      </td>
                      <td className="py-3.5 whitespace-nowrap">
                        {cab.id === 'krajan' ? (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                            Buka sekarang
                          </span>
                        ) : cab.statusTipe === 'scheduled' ? (
                          <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 font-semibold">
                            {cab.statusHariIni}
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 font-medium">
                            Tutup hari ini
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleSelectCabang(cab)}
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

        {/* Right Edit Card */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4"
        >
          <div>
            <h2 className="font-bold text-base text-slate-900">Ubah {nama}</h2>
            <p className="text-xs text-slate-400">
              Perubahan langsung tampil di peta setelah disimpan.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Nama cabang</label>
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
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
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Titik lokasi</label>
            <div className="relative">
              <div className="absolute top-2.5 left-2.5 z-10 bg-white/95 backdrop-blur-xs px-2.5 py-1 rounded-lg shadow-xs border border-slate-200 text-[11px] font-medium text-slate-700 inline-flex items-center gap-1.5">
                <LocateFixed className="w-3.5 h-3.5 text-emerald-700" />
                Geser pin untuk memindahkan titik
              </div>
              <div
                ref={miniMapRef}
                className="w-full h-44 rounded-xl overflow-hidden border border-slate-200 z-0"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              Titik ini dipakai untuk menghitung jarak di peta nasabah.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Hari buka</label>
            <div className="flex flex-wrap gap-1.5">
              {HARI_LIST.map((h) => {
                const active = hariBuka.includes(h);
                return (
                  <button
                    key={h}
                    type="button"
                    onClick={() => toggleHari(h)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors ${
                      active
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {active && <Check className="w-3 h-3" />}
                    {h}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Jam buka</label>
              <div className="relative">
                <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={jamBuka}
                  onChange={(e) => setJamBuka(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Jam tutup</label>
              <div className="relative">
                <Clock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={jamTutup}
                  onChange={(e) => setJamTutup(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Nomor telepon cabang</label>
            <div className="relative">
              <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={telepon}
                onChange={(e) => setTelepon(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs font-medium"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Dipakai tombol Telepon Pengurus di peta.</p>
          </div>

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-xs font-semibold"
            >
              <Check className="w-4 h-4" />
              Simpan Perubahan
            </button>
            <button
              type="button"
              className="px-4 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}