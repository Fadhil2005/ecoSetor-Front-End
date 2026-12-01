import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  MapPin,
  Calendar,
  Navigation,
  Phone,
  X,
  Plus,
  Minus,
  Crosshair,
  Recycle,
  Star,
} from 'lucide-react';

function getStatusBadgeStyle(status) {
  if (status === 'open') return 'bg-eco-soft text-eco-primary';
  if (status === 'later') return 'bg-amber-100 text-amber-800';
  return 'bg-gray-100 text-gray-500';
}

export default function BranchMap({
  branches,
  userLocation,
  selectedBranch,
  onSelectBranch,
  onClosePopup,
  registeredBranchName = null,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [userLocation.lat, userLocation.lng],
      zoom: 15,
      zoomControl: false,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const userIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `
        <div style="width:24px;height:24px;border-radius:9999px;background:rgba(245,158,11,0.25);display:flex;align-items:center;justify-content:center;">
          <div style="width:12px;height:12px;border-radius:9999px;background:#F59E0B;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.3);"></div>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    L.marker([userLocation.lat, userLocation.lng], { icon: userIcon }).addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [userLocation.lat, userLocation.lng]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    branches.forEach((branch) => {
      const isSelected = selectedBranch?.id === branch.id;
      const bg = isSelected
        ? '#143622'
        : branch.status === 'open' || branch.status === 'later'
        ? '#2E7D47'
        : '#6B7280';

      const icon = L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div style="display:flex;align-items:center;gap:6px;white-space:nowrap;cursor:pointer;">
            <div style="width:32px;height:32px;border-radius:9999px;background:${bg};color:white;display:flex;align-items:center;justify-content:center;border:2.5px solid white;box-shadow:0 3px 10px rgba(0,0,0,0.25);transform:${
              isSelected ? 'scale(1.15)' : 'scale(1)'
            };transition:transform 0.15s;">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M7 19H4.815a1.83 1.83 0 0 1-1.57-.881 1.785 1.785 0 0 1-.004-1.784L7.196 9.5"/>
                <path d="M11 19h8.2a1.8 1.8 0 0 0 1.55-.89 1.77 1.77 0 0 0 0-1.78l-1.95-3.33"/>
                <path d="m14 16-3 3 3 3"/>
                <path d="M8.293 13.596 7.196 9.5 3.1 10.598"/>
                <path d="m9.344 5.811 1.093-1.892A1.83 1.83 0 0 1 11.985 3a1.784 1.784 0 0 1 1.546.888l3.943 6.843"/>
                <path d="m13.378 9.633 4.096 1.098 1.097-4.096"/>
              </svg>
            </div>
            <span style="background:rgba(255,255,255,0.94);padding:2px 8px;border-radius:6px;font-size:11px;font-weight:600;color:#1F2937;box-shadow:0 1px 4px rgba(0,0,0,0.12);">
              ${branch.name}
            </span>
          </div>
        `,
        iconSize: [140, 34],
        iconAnchor: [16, 17],
      });

      const marker = L.marker([branch.lat, branch.lng], { icon })
        .addTo(map)
        .on('click', () => onSelectBranch(branch));

      markersRef.current.push(marker);
    });
  }, [branches, selectedBranch, onSelectBranch]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectedBranch) return;
    map.flyTo([selectedBranch.lat, selectedBranch.lng], 16, { duration: 0.5 });
  }, [selectedBranch]);

  const handleRecenter = () => {
    mapInstanceRef.current?.flyTo([userLocation.lat, userLocation.lng], 15, { duration: 0.5 });
  };

  const isRegistered =
    registeredBranchName && selectedBranch?.name === registeredBranchName;

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {selectedBranch && (
        <div className="absolute top-5 left-1/2 -translate-x-1/2 sm:left-8 sm:translate-x-0 z-[500] w-[calc(100%-2rem)] max-w-sm bg-white rounded-2xl shadow-xl border border-gray-100 p-5">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-eco-soft text-eco-primary flex items-center justify-center shrink-0">
                <Recycle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-base leading-snug">
                  {selectedBranch.name}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeStyle(
                      selectedBranch.status
                    )}`}
                  >
                    {selectedBranch.statusLabel}
                  </span>
                  {isRegistered && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200/80">
                      <Star className="w-3 h-3" />
                      Cabang kamu
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClosePopup}
              className="p-1 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition"
              aria-label="Tutup detail cabang"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2 text-xs text-gray-600 mb-4">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
              <span>{selectedBranch.address}</span>
            </p>
            <p className="flex items-start gap-2">
              <Calendar className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
              <span>{selectedBranch.schedule}</span>
            </p>
            <p className="flex items-start gap-2">
              <Navigation className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
              <span>{selectedBranch.distancePopupText}</span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${selectedBranch.lat},${selectedBranch.lng}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 bg-eco-primary hover:bg-eco-hover text-white text-xs font-semibold py-2.5 px-3 rounded-lg transition"
            >
              <Navigation className="w-3.5 h-3.5" />
              Petunjuk Arah
            </a>
            <a
              href={`tel:${selectedBranch.phone}`}
              className="inline-flex items-center justify-center gap-1.5 bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-xs font-semibold py-2.5 px-3 rounded-lg transition"
            >
              <Phone className="w-3.5 h-3.5" />
              Telepon Pengurus
            </a>
          </div>
        </div>
      )}

      <div className="absolute bottom-6 right-5 z-[500] flex flex-col gap-2">
        <button
          type="button"
          onClick={handleRecenter}
          title="Pusatkan ke lokasimu"
          className="w-10 h-10 bg-white hover:bg-gray-50 text-gray-700 rounded-xl shadow-md border border-gray-200 flex items-center justify-center transition"
        >
          <Crosshair className="w-4 h-4" />
        </button>
        <div className="bg-white rounded-xl shadow-md border border-gray-200 flex flex-col overflow-hidden">
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.zoomIn()}
            title="Perbesar"
            className="w-10 h-10 hover:bg-gray-50 text-gray-700 flex items-center justify-center border-b border-gray-200 transition"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => mapInstanceRef.current?.zoomOut()}
            title="Perkecil"
            className="w-10 h-10 hover:bg-gray-50 text-gray-700 flex items-center justify-center transition"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}