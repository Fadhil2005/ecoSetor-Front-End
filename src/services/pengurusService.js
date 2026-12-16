import { apiRequest } from './api';

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

function formatDateParts(isoString) {
  const date = isoString ? new Date(isoString) : null;
  if (!date || Number.isNaN(date.getTime())) {
    return { timeText: '-', shortDate: '-', dateText: '-', dateObj: null };
  }

  const day = date.getDate();
  const month = MONTH_SHORT[date.getMonth()];
  const year = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');

  return {
    timeText: `${hh}.${mm}`,
    shortDate: `${day} ${month} ${year}`,
    dateText: `${day} ${month} ${year}, ${hh}.${mm}`,
    dateObj: date,
  };
}

function isSameLocalDay(dateA, dateB) {
  if (!dateA || !dateB) return false;
  return (
    dateA.getFullYear() === dateB.getFullYear() &&
    dateA.getMonth() === dateB.getMonth() &&
    dateA.getDate() === dateB.getDate()
  );
}

function getInitials(name) {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'N';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

function mapNasabahStatus(rawStatus) {
  const s = String(rawStatus || '').toLowerCase();
  if (s === 'aktif') return 'Terverifikasi';
  if (s === 'menunggu_aktivasi') return 'Menunggu aktivasi';
  if (s === 'nonaktif') return 'Nonaktif';
  return rawStatus || 'Aktif';
}

function pickActiveHarga(hargaList = []) {
  if (!hargaList.length) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const activeNow = hargaList.find((row) => {
    const start = row.berlaku_mulai ? new Date(row.berlaku_mulai) : null;
    const end = row.berlaku_sampai ? new Date(row.berlaku_sampai) : null;
    if (start) start.setHours(0, 0, 0, 0);
    if (end) end.setHours(23, 59, 59, 999);

    const started = !start || start <= today;
    const notEnded = !end || end >= today;
    return started && notEnded;
  });

  if (activeNow) return activeNow;
  const openEnded = hargaList.find((row) => !row.berlaku_sampai);
  return openEnded || hargaList[0];
}

function mapWastePrices(jenisRows = [], hargaRows = []) {
  const activeJenis = jenisRows.filter((j) => j.status_aktif !== false);

  const hargaByJenis = new Map();
  hargaRows.forEach((h) => {
    const list = hargaByJenis.get(h.jenis_sampah_id) || [];
    list.push(h);
    hargaByJenis.set(h.jenis_sampah_id, list);
  });

  let latestDateObj = null;

  const wastePrices = activeJenis.map((j) => {
    const activeHarga = pickActiveHarga(hargaByJenis.get(j.id_jenis_sampah) || []);
    if (activeHarga?.berlaku_mulai) {
      const d = new Date(activeHarga.berlaku_mulai);
      if (!Number.isNaN(d.getTime()) && (!latestDateObj || d > latestDateObj)) {
        latestDateObj = d;
      }
    }

    return {
      id: String(j.id_jenis_sampah),
      jenisSampahId: j.id_jenis_sampah,
      kategoriId: j.kategori_id,
      nama: j.nama_jenis,
      kategori: j.nama_kategori || '-',
      klasifikasi: j.klasifikasi || '-',
      harga: Number(activeHarga?.harga_per_kg || 0),
      hargaId: activeHarga?.id_harga || null,
      berlakuMulai: activeHarga?.berlaku_mulai
        ? formatDateParts(activeHarga.berlaku_mulai).shortDate
        : '-',
    };
  });

  return {
    wastePrices,
    latestPriceDate: latestDateObj
      ? formatDateParts(latestDateObj.toISOString()).shortDate
      : '-',
  };
}

function mapNasabahRow(row) {
  const joined = formatDateParts(row.tanggal_bergabung);
  const saldoBuku = Number(row.saldo || 0);
  const saldoTertahan = Number(row.saldo_tertahan || 0);
  const rawVouchers = Array.isArray(row.vouchers_aktif) ? row.vouchers_aktif : [];

  const vouchers = rawVouchers.map((v) => {
    const isPercent = v.jenis_bonus === 'persentase';
    const nilaiBonus = Number(v.nilai_bonus || 0);
    const maksBonus = v.maksimal_bonus !== null ? Number(v.maksimal_bonus) : null;
    const minBerat = v.minimal_berat !== null ? Number(v.minimal_berat) : 0;

    return {
      id: String(v.id_voucher_nasabah),
      voucherNasabahId: v.id_voucher_nasabah,
      voucherId: v.voucher_id,
      kode: v.kode_voucher || '',
      nama: v.nama_voucher,
      deskripsi:
        v.deskripsi ||
        (isPercent
          ? `Bonus ${nilaiBonus}%${maksBonus ? `, maksimal Rp${maksBonus.toLocaleString('id-ID')}` : ''}.`
          : `Bonus tetap Rp${nilaiBonus.toLocaleString('id-ID')}.`),
      caraDapat: v.cara_dapat || 'klaim',
      jenisBonus: v.jenis_bonus,
      kategoriId: v.kategori_id || null,
      kategoriSyarat: v.nama_kategori || 'Semua',
      minBerat,
      persen: isPercent ? nilaiBonus : 0,
      nominalTetap: !isPercent ? nilaiBonus : 0,
      maksBonus,
      kedaluwarsa: v.tanggal_kedaluwarsa
        ? formatDateParts(v.tanggal_kedaluwarsa).shortDate
        : '-',
    };
  });

  return {
    id: row.nomor_nasabah || `NSB-${row.id_nasabah}`,
    nasabahId: row.id_nasabah,
    nomorNasabah: row.nomor_nasabah || `NSB-${row.id_nasabah}`,
    nama: row.nama_lengkap || '-',
    username: row.username || '-',
    inisial: getInitials(row.nama_lengkap),
    nik: row.nik || '-',
    tanggalLahir: row.tanggal_lahir || null,
    alamat: row.alamat || '-',
    nomorHp: row.nomor_hp || '-',
    status: mapNasabahStatus(row.status),
    rawStatus: row.status || 'aktif',
    didaftarkan: joined.shortDate,
    saldo: Math.max(0, saldoBuku - saldoTertahan),
    saldoBuku,
    saldoTertahan,
    vouchers,
  };
}

function mapSetoranRow(row) {
  const { timeText, shortDate, dateText, dateObj } = formatDateParts(
    row.tanggal_transaksi
  );
  const berat = Number(row.total_berat || 0);
  const nilaiSampah = Number(row.total_nilai_sampah || 0);
  const bonus = Number(row.total_bonus || 0);
  const nominal = Number(row.nominal || 0);

  const rincianParts = [`${berat.toLocaleString('id-ID')} kg`];
  if (bonus > 0) {
    rincianParts.push(`termasuk bonus Rp${bonus.toLocaleString('id-ID')}`);
  }

  return {
    id: `setoran-${row.id_transaksi}`,
    transaksiId: row.id_transaksi,
    noTransaksi: row.nomor_transaksi || `STR-${row.id_transaksi}`,
    nasabahId: row.nasabah_id,
    nasabah: row.nama_nasabah || '-',
    noNasabah: row.nomor_nasabah || '-',
    cabang: row.nama_cabang || '-',
    jenis: 'Setoran',
    rawJenis: 'setoran',
    status: row.status || 'berhasil',
    rincian: rincianParts.join(' · '),
    totalBerat: berat,
    totalNilaiSampah: nilaiSampah,
    totalBonus: bonus,
    nominal,
    saldoSebelum: Number(row.saldo_sebelum || 0),
    saldoSesudah: Number(row.saldo_sesudah || 0),
    catatan: row.catatan || '',
    dicatatOleh: row.nama_petugas || 'Pengurus',
    waktu: timeText,
    tanggal: shortDate,
    dateText,
    rawDate: dateObj,
  };
}

function mapTarikTunaiRow(row) {
  const createdAt = row.updated_at || row.tanggal_transaksi || row.created_at;
  const { timeText, shortDate, dateText, dateObj } = formatDateParts(createdAt);
  const nominal = Number(row.nominal || 0);
  const status = String(row.status || 'diajukan').toLowerCase();

  return {
    id: `tarik-${row.id_transaksi}`,
    transaksiId: row.id_transaksi,
    noTransaksi: row.nomor_transaksi || `TRK-${row.id_transaksi}`,
    nasabahId: row.nasabah_id,
    nasabah: row.nama_nasabah || '-',
    noNasabah: row.nomor_nasabah || '-',
    cabang: row.nama_cabang || '-',
    jenis: 'Penarikan',
    rawJenis: 'tarik_tunai',
    status,
    rincian:
      status === 'diajukan'
        ? 'Pengajuan tarik tunai (menunggu penyerahan)'
        : 'Tarik saldo tunai',
    totalBerat: 0,
    totalNilaiSampah: 0,
    totalBonus: 0,
    nominal: -Math.abs(nominal),
    nominalAbs: Math.abs(nominal),
    saldoSebelum: Number(row.saldo_sebelum || 0),
    saldoSesudah: Number(row.saldo_sesudah || 0),
    catatan: row.catatan || '',
    dicatatOleh: status === 'berhasil' ? 'Pengurus Cabang' : 'Diajukan nasabah',
    waktu: timeText,
    tanggal: shortDate,
    dateText,
    rawDate: dateObj,
  };
}

function mapVerifikasiRekeningRow(row) {
  const namaNasabah = row.nama_lengkap || row.nama_nasabah || '-';
  const namaPemilik = row.nama_pemilik || '-';
  const created = formatDateParts(row.created_at);
  const usableAt = formatDateParts(row.dapat_digunakan_mulai);
  const status = String(row.status_verifikasi || row.status || 'menunggu').toLowerCase();
  const jenis = row.jenis_rekening === 'bank' ? 'bank' : 'e_wallet';

  const normalizedNasabah = namaNasabah.trim().toLowerCase().replace(/\s+/g, ' ');
  const normalizedPemilik = namaPemilik.trim().toLowerCase().replace(/\s+/g, ' ');

  return {
    id: `rek-${row.id_rekening}`,
    rekeningId: row.id_rekening,
    nasabahId: row.nasabah_id,
    nomorNasabah: row.nomor_nasabah || `NSB-${row.nasabah_id || ''}`,
    namaNasabah,
    inisial: getInitials(namaNasabah),
    jenisRekening: jenis,
    jenisLabel: jenis === 'bank' ? 'Rekening Bank' : 'E-Wallet',
    provider: row.nama_bank_ewallet || '-',
    nomorRekening: row.nomor_rekening || '-',
    namaPemilik,
    namaCocok: Boolean(normalizedNasabah && normalizedNasabah === normalizedPemilik),
    status,
    dapatDigunakanMulai: row.dapat_digunakan_mulai ? usableAt.dateText : null,
    catatan: row.catatan_terakhir || row.catatan || '',
    createdAtText: created.dateText,
    createdShort: created.shortDate,
    rawDate: created.dateObj,
  };
}

function mapPencairanRow(row) {
  const created = formatDateParts(row.created_at || row.tanggal_transaksi);
  const updated = formatDateParts(row.updated_at || row.created_at);
  const nominal = Number(row.nominal || 0);
  const biayaAdmin = Number(row.biaya_admin || 0);
  const nominalDiterima =
    row.nominal_diterima != null
      ? Number(row.nominal_diterima)
      : Math.max(0, nominal - biayaAdmin);
  const status = String(row.status || 'diajukan').toLowerCase();
  const jenisRekening = row.jenis_rekening === 'bank' ? 'bank' : 'e_wallet';
  const namaNasabah = row.nama_nasabah || '-';

  return {
    id: `pencairan-${row.id_transaksi}`,
    transaksiId: row.id_transaksi,
    noTransaksi: row.nomor_transaksi || `PCR-${row.id_transaksi}`,
    nasabahId: row.nasabah_id,
    nasabah: namaNasabah,
    inisial: getInitials(namaNasabah),
    noNasabah: row.nomor_nasabah || '-',
    cabang: row.nama_cabang || '-',
    rekeningId: row.rekening_id,
    jenisRekening,
    jenisLabel: jenisRekening === 'bank' ? 'Rekening Bank' : 'E-Wallet',
    provider: row.nama_bank_ewallet || '-',
    nomorRekening: row.nomor_rekening || '-',
    namaPemilik: row.nama_pemilik || namaNasabah,
    nominal,
    biayaAdmin,
    nominalDiterima,
    saldoSebelum: Number(row.saldo_sebelum || 0),
    saldoSesudah: Number(row.saldo_sesudah || 0),
    status,
    catatan: row.catatan || '',
    fileBukti: row.file_bukti || null,
    buktiDiunggahPada: row.bukti_diunggah_pada
      ? formatDateParts(row.bukti_diunggah_pada).dateText
      : null,
    dateText: created.dateText,
    shortDate: created.shortDate,
    updatedText: updated.dateText,
    rawDate: created.dateObj,
  };
}

function computeTodaySummary(
  setoranList,
  tarikTunaiList,
  verifikasiRekeningList,
  pencairanList
) {
  const today = new Date();

  const todaySetoran = setoranList.filter(
    (tx) => tx.status === 'berhasil' && isSameLocalDay(tx.rawDate, today)
  );
  const todayTarikTunai = tarikTunaiList.filter(
    (tx) => tx.status === 'berhasil' && isSameLocalDay(tx.rawDate, today)
  );

  return {
    setoranCount: todaySetoran.length,
    totalBeratKg: todaySetoran.reduce((sum, tx) => sum + tx.totalBerat, 0),
    totalNilaiSetoran: todaySetoran.reduce((sum, tx) => sum + tx.nominal, 0),
    totalPenarikanTunai: todayTarikTunai.reduce(
      (sum, tx) => sum + tx.nominalAbs,
      0
    ),
    pendingTarikTunaiCount: tarikTunaiList.filter((tx) => tx.status === 'diajukan')
      .length,
    pendingVerifikasiRekeningCount: verifikasiRekeningList.filter(
      (r) => r.status === 'menunggu'
    ).length,
    pendingPencairanCount: pencairanList.filter((p) => p.status === 'diajukan')
      .length,
  };
}

export async function fetchPengurusBootstrap(user) {
  const [
    cabangRes,
    nasabahRes,
    transaksiRes,
    tarikTunaiRes,
    jenisRes,
    hargaRes,
    verifikasiRekeningRes,
    pencairanRes,
  ] = await Promise.all([
    user?.cabang_id
      ? apiRequest(`/cabang/${user.cabang_id}`, { auth: false }).catch(() => null)
      : Promise.resolve(null),
    apiRequest('/nasabah').catch(() => null),
    apiRequest('/transaksi').catch(() => null),
    apiRequest('/tarik-tunai/pengurus').catch(() => null),
    apiRequest('/jenis-sampah').catch(() => null),
    apiRequest('/harga-sampah').catch(() => null),
    apiRequest('/verifikasi-rekening').catch(() => null),
    apiRequest('/pencairan/pengurus').catch(() => null),
  ]);

  const cabangData = cabangRes?.data || null;
  const nasabahRows = Array.isArray(nasabahRes?.data) ? nasabahRes.data : [];
  const transaksiRows = Array.isArray(transaksiRes?.data)
    ? transaksiRes.data
    : [];
  const tarikTunaiRows = Array.isArray(tarikTunaiRes?.data)
    ? tarikTunaiRes.data
    : [];
  const jenisRows = Array.isArray(jenisRes?.data) ? jenisRes.data : [];
  const hargaRows = Array.isArray(hargaRes?.data) ? hargaRes.data : [];
  const verifikasiRekeningRows = Array.isArray(verifikasiRekeningRes?.data)
    ? verifikasiRekeningRes.data
    : [];
  const pencairanRows = Array.isArray(pencairanRes?.data)
    ? pencairanRes.data
    : [];

  const nasabahList = nasabahRows.map(mapNasabahRow);
  const setoranList = transaksiRows.map(mapSetoranRow);
  const tarikTunaiList = tarikTunaiRows.map(mapTarikTunaiRow);
  const verifikasiRekeningList = verifikasiRekeningRows.map(
    mapVerifikasiRekeningRow
  );
  const pencairanList = pencairanRows.map(mapPencairanRow);

  // Gabungkan setoran & tarik tunai yang berhasil untuk tabel riwayat utama
  const transactions = [
    ...setoranList,
    ...tarikTunaiList.filter((t) => t.status === 'berhasil'),
  ].sort((a, b) => {
    const timeA = a.rawDate ? a.rawDate.getTime() : 0;
    const timeB = b.rawDate ? b.rawDate.getTime() : 0;
    return timeB - timeA;
  });

  const { wastePrices, latestPriceDate } = mapWastePrices(jenisRows, hargaRows);
  const todaySummary = computeTodaySummary(
    setoranList,
    tarikTunaiList,
    verifikasiRekeningList,
    pencairanList
  );

  return {
    officer: {
      id: user?.id_user || user?.id || null,
      nama: user?.nama_lengkap || user?.name || 'Pengurus',
      username: user?.username || '-',
      cabangId: user?.cabang_id || null,
    },
    branch: {
      id: cabangData?.id_cabang || user?.cabang_id || null,
      nama: cabangData?.nama_cabang || 'Cabang EcoSetor',
      alamat: cabangData?.alamat || '-',
      telepon: cabangData?.nomor_telepon || '-',
      statusAktif: cabangData?.status_aktif !== false,
    },
    nasabahList,
    wastePrices,
    latestPriceDate,
    setoranList,
    tarikTunaiList,
    transactions,
    todaySummary,
    verifikasiRekeningList,
    pencairanList,
  };
}

export async function fetchTransaksiDetail(transaksiId) {
  const res = await apiRequest(`/transaksi/${transaksiId}`);
  return res?.data || null;
}

export async function submitCreateNasabah(payload) {
  return apiRequest('/nasabah', {
    method: 'POST',
    body: {
      nama_lengkap: payload.namaLengkap.trim(),
      username: payload.username.trim(),
      nik: payload.nik.trim(),
      tanggal_lahir: payload.tanggalLahir || null,
      alamat: payload.alamat?.trim() || null,
      nomor_hp: payload.nomorHp?.trim() || null,
    },
  });
}

export async function submitCreateSetoran(payload) {
  return apiRequest('/transaksi', {
    method: 'POST',
    body: {
      nasabah_id: Number(payload.nasabahId),
      detail_setoran: payload.items.map((item) => ({
        jenis_sampah_id: Number(item.jenisSampahId),
        berat: Number(item.berat),
      })),
      ...(payload.voucherNasabahId
        ? { voucher_nasabah_id: Number(payload.voucherNasabahId) }
        : {}),
    },
  });
}

export async function submitProsesTarikTunai(transaksiId) {
  return apiRequest(`/tarik-tunai/${transaksiId}/proses`, {
    method: 'PUT',
  });
}

export async function fetchVerifikasiRekeningDetail(rekeningId) {
  const res = await apiRequest(`/verifikasi-rekening/${rekeningId}`);
  return res?.data || null;
}

export async function submitVerifikasiRekening({ rekeningId, status, catatan = '' }) {
  return apiRequest('/verifikasi-rekening', {
    method: 'POST',
    body: {
      rekening_id: Number(rekeningId),
      status,
      catatan: catatan.trim() || undefined,
    },
  });
}

export async function submitResetVerifikasiRekening(rekeningId, catatan = '') {
  return apiRequest(`/verifikasi-rekening/${rekeningId}`, {
    method: 'PUT',
    body: {
      catatan: catatan.trim() || undefined,
    },
  });
}

export async function submitTeruskanPencairan(transaksiId, catatan = '') {
  return apiRequest(`/pencairan/${transaksiId}/teruskan`, {
    method: 'PUT',
    body: {
      catatan: catatan.trim() || undefined,
    },
  });
}

export async function submitTolakPencairan(transaksiId, catatan) {
  return apiRequest(`/pencairan/${transaksiId}/tolak`, {
    method: 'PUT',
    body: {
      catatan: String(catatan || '').trim(),
    },
  });
}