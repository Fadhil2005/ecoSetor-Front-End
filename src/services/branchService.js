import { apiRequest } from './api';

export const DEFAULT_USER_LOCATION = { lat: -7.561, lng: 110.826 };

function calculateDistanceMeters(from, to) {
  const R = 6371000; // radius bumi (meter)
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(from.lat)) *
      Math.cos(toRad(to.lat)) *
      Math.sin(dLng / 2) ** 2;

  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

function formatDistanceInfo(meters) {
  if (!Number.isFinite(meters)) {
    return {
      distanceMeters: 999999,
      distanceText: 'Jarak belum tersedia',
      distancePopupText: 'Koordinat lokasi belum tersedia',
    };
  }

  const distStr =
    meters < 1000
      ? `${meters} m`
      : `${(meters / 1000).toFixed(1).replace('.', ',')} km`;

  const travelStr =
    meters < 1500
      ? `sekitar ${Math.max(1, Math.round(meters / 75))} menit jalan kaki`
      : `sekitar ${Math.max(1, Math.round(meters / 350))} menit naik motor`;

  return {
    distanceMeters: meters,
    distanceText: `${distStr}, ${travelStr}`,
    distancePopupText: `${distStr} dari lokasimu, ${travelStr}`,
  };
}

export async function getBranches(customUserLocation = DEFAULT_USER_LOCATION) {
  const res = await apiRequest('/cabang', {
    method: 'GET',
    auth: false,
  });

  const rows = Array.isArray(res?.data) ? res.data : [];

  const branches = rows
    .filter((item) => item.status_aktif !== false)
    .map((item) => {
      const lat =
        item.latitude !== null && item.latitude !== undefined
          ? Number(item.latitude)
          : null;
      const lng =
        item.longitude !== null && item.longitude !== undefined
          ? Number(item.longitude)
          : null;

      const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);
      const distanceMeters = hasCoords
        ? calculateDistanceMeters(customUserLocation, { lat, lng })
        : Infinity;

      const distanceInfo = formatDistanceInfo(distanceMeters);
      const isActive = item.status_aktif !== false;

      return {
        ...item,
        id: String(item.id_cabang),
        name: item.nama_cabang || 'Cabang EcoSetor',
        status: isActive ? 'open' : 'closed',
        statusLabel: isActive ? 'Cabang aktif' : 'Tutup sementara',
        isOpenToday: isActive,
        address: item.alamat || 'Alamat belum tersedia',
        schedule:
          item.jadwal_operasional ||
          'Hubungi cabang untuk info jadwal operasional',
        phone: item.nomor_telepon || '-',
        lat,
        lng,
        ...distanceInfo,
      };
    })
    .sort((a, b) => a.distanceMeters - b.distanceMeters);

  return {
    userLocation: customUserLocation,
    branches,
  };
}