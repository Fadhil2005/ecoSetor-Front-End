import { apiRequest } from './api';

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

function formatShortDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]}`;
}

function formatFullDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '-';
  return `${d.getDate()} ${MONTH_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

function formatTime(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}.${mm}`;
}

function getLocalDateKey(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getMondayStart(dateInput) {
  const d = new Date(dateInput);
  d.setHours(0, 0, 0, 0);
  const day = d.getDay(); // 0 = Minggu, 1 = Senin, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function getInitials(name) {
  const words = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return 'PG';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

function getTxDate(row) {
  return row?.tanggal_transaksi || row?.created_at || row?.updated_at || null;
}

function filterByCabang(rows, cabangId) {
  if (!cabangId || cabangId === 'all') return rows;
  return rows.filter((r) => String(r.cabang_id) === String(cabangId));
}

async function fetchSetoranByCabangIds(cabangIds) {
  if (!cabangIds.length) return [];
  const results = await Promise.all(
    cabangIds.map((id) =>
      apiRequest(`/transaksi?cabang_id=${id}`).catch(() => null)
    )
  );

  const seen = new Set();
  const merged = [];
  results.forEach((res) => {
    const rows = Array.isArray(res?.data) ? res.data : [];
    rows.forEach((row) => {
      const key = row.id_transaksi ?? row.nomor_transaksi;
      if (key != null && seen.has(key)) return;
      if (key != null) seen.add(key);
      merged.push(row);
    });
  });
  return merged;
}

function buildNasabahMapFromTransactions(
  setoranRows,
  pencairanRows,
  tarikTunaiRows,
  cabangNameById
) {
  const allRows = [
    ...setoranRows.map((r) => ({ ...r, _src: 'setoran' })),
    ...pencairanRows.map((r) => ({ ...r, _src: 'pencairan' })),
    ...tarikTunaiRows.map((r) => ({ ...r, _src: 'tarik_tunai' })),
  ];

  // Urutkan dari yang paling lama ke terbaru agar saldo_sesudah terakhir yang tersimpan
  allRows.sort((a, b) => {
    const ta = new Date(getTxDate(a) || 0).getTime();
    const tb = new Date(getTxDate(b) || 0).getTime();
    return ta - tb;
  });

  const map = new Map();
  allRows.forEach((row) => {
    const id = row.nasabah_id;
    if (id == null) return;
    const key = String(id);
    const existing = map.get(key) || {
      id_nasabah: id,
      nomor_nasabah: row.nomor_nasabah || `NSB-${String(id).padStart(4, '0')}`,
      nama_lengkap: row.nama_nasabah || 'Nasabah',
      cabang_id: row.cabang_id ?? null,
      nama_cabang:
        row.nama_cabang || cabangNameById.get(String(row.cabang_id)) || '-',
      status: 'aktif',
      saldo: 0,
      jumlah_setoran: 0,
      total_berat_kg: 0,
      terakhir_transaksi: null,
    };

    if (row.nomor_nasabah) existing.nomor_nasabah = row.nomor_nasabah;
    if (row.nama_nasabah) existing.nama_lengkap = row.nama_nasabah;
    if (row.cabang_id != null) {
      existing.cabang_id = row.cabang_id;
      existing.nama_cabang =
        row.nama_cabang ||
        cabangNameById.get(String(row.cabang_id)) ||
        existing.nama_cabang;
    }

    if (row._src === 'setoran' && String(row.status || 'berhasil').toLowerCase() !== 'dibatalkan') {
      existing.jumlah_setoran += 1;
      existing.total_berat_kg += Number(row.total_berat || 0);
    }

    if (row.saldo_sesudah != null && String(row.status || '').toLowerCase() !== 'ditolak') {
      existing.saldo = Number(row.saldo_sesudah || 0);
    }

    const txDate = getTxDate(row);
    if (txDate) existing.terakhir_transaksi = txDate;

    map.set(key, existing);
  });

  return Array.from(map.values());
}

export async function fetchRingkasanAdmin({ cabangId = 'all', weeks = 8 } = {}) {
  const [cabangRaw, pengurusRaw, pencairanRaw, tarikTunaiRaw] =
    await Promise.all([
      fetchCabangAdmin().catch(() => []),
      fetchPengurusAdmin().catch(() => []),
      fetchPencairanAdmin().catch(() => []),
      fetchTarikTunaiAdmin().catch(() => []),
    ]);

  const cabangNameById = new Map(
    cabangRaw.map((c) => [String(c.id_cabang), c.nama_cabang])
  );

  const targetCabangIds =
    cabangId && cabangId !== 'all'
      ? [cabangId]
      : cabangRaw.map((c) => c.id_cabang);

  const setoranAll = await fetchSetoranByCabangIds(targetCabangIds);

  const setoranRows = filterByCabang(setoranAll, cabangId);
  const pencairanRows = filterByCabang(pencairanRaw, cabangId);
  const tarikTunaiRows = filterByCabang(tarikTunaiRaw, cabangId);
  const pengurusRows = filterByCabang(pengurusRaw, cabangId);

  const nasabahList = buildNasabahMapFromTransactions(
    setoranRows,
    pencairanRows,
    tarikTunaiRows,
    cabangNameById
  );

  const now = new Date();
  const todayKey = getLocalDateKey(now.toISOString());
  const currentWeekStart = getMondayStart(now);

  // 1. Rekap per cabang
  const cabangFiltered =
    cabangId && cabangId !== 'all'
      ? cabangRaw.filter((c) => String(c.id_cabang) === String(cabangId))
      : cabangRaw;

  const cabangList = cabangFiltered.map((c) => {
    const cid = String(c.id_cabang);
    const aktif = c.status_aktif !== false;
    const cSetoran = setoranRows.filter((s) => String(s.cabang_id) === cid);
    const cNasabah = nasabahList.filter((n) => String(n.cabang_id) === cid);

    let setoranMingguIniKg = 0;
    let setoranHariIniKg = 0;
    let transaksiHariIni = 0;

    cSetoran.forEach((s) => {
      const dt = getTxDate(s);
      if (!dt) return;
      const d = new Date(dt);
      const berat = Number(s.total_berat || 0);
      if (d >= currentWeekStart) {
        setoranMingguIniKg += berat;
      }
      if (getLocalDateKey(dt) === todayKey) {
        setoranHariIniKg += berat;
        transaksiHariIni += 1;
      }
    });

    const totalSaldo = cNasabah.reduce((sum, n) => sum + Number(n.saldo || 0), 0);

    return {
      id: cid,
      cabangId: c.id_cabang,
      nama: c.nama_cabang,
      alamat: c.alamat || '-',
      telepon: c.nomor_telepon || '-',
      statusAktif: aktif,
      nasabahAktif: cNasabah.length,
      nasabahNonaktif: 0,
      nasabahMenunggu: 0,
      totalSaldo,
      setoranMingguIniKg: Number(setoranMingguIniKg.toFixed(2)),
      setoranHariIniKg: Number(setoranHariIniKg.toFixed(2)),
      transaksiHariIni,
      statusHariIni: !aktif
        ? 'Nonaktif'
        : transaksiHariIni > 0
          ? `${transaksiHariIni} setoran hari ini`
          : 'Aktif',
      statusTipe: !aktif ? 'closed' : transaksiHariIni > 0 ? 'open' : 'scheduled',
    };
  });

  // 2. Aktivitas pengurus
  const aktivitasPengurus = pengurusRows.map((p) => {
    const pName = String(p.nama_lengkap || '').trim().toLowerCase();
    const pCabang = String(p.cabang_id ?? '');

    const pSetoran = setoranRows.filter((s) => {
      const sameUser =
        s.dicatat_oleh != null && String(s.dicatat_oleh) === String(p.id_user);
      const sameName =
        String(s.nama_petugas || '').trim().toLowerCase() === pName &&
        String(s.cabang_id ?? '') === pCabang;
      return sameUser || sameName;
    });

    const pTarik = tarikTunaiRows.filter(
      (t) => String(t.cabang_id ?? '') === pCabang
    );

    const lastSetoranIso = pSetoran
      .map(getTxDate)
      .filter(Boolean)
      .sort()
      .pop();
    const lastTarikIso = pTarik
      .map(getTxDate)
      .filter(Boolean)
      .sort()
      .pop();

    return {
      id: p.id_user,
      nama: p.nama_lengkap,
      inisial: getInitials(p.nama_lengkap),
      cabangId: p.cabang_id,
      namaCabang:
        p.nama_cabang || cabangNameById.get(pCabang) || '-',
      jumlahSetoran: pSetoran.length,
      totalBeratKg: Number(
        pSetoran.reduce((sum, s) => sum + Number(s.total_berat || 0), 0).toFixed(2)
      ),
      totalNilaiSetoran: pSetoran.reduce(
        (sum, s) => sum + Number(s.nominal || 0),
        0
      ),
      terakhirSetoran: formatTime(lastSetoranIso),
      jumlahPenarikan: pTarik.length,
      totalPenarikan: pTarik.reduce((sum, t) => sum + Number(t.nominal || 0), 0),
      terakhirPenarikan: formatTime(lastTarikIso),
    };
  });

  // 3. Tren mingguan
  const totalWeeks = Math.max(1, Number(weeks) || 8);
  const buckets = [];
  for (let i = totalWeeks - 1; i >= 0; i -= 1) {
    const ws = new Date(currentWeekStart);
    ws.setDate(ws.getDate() - i * 7);
    const we = new Date(ws);
    we.setDate(we.getDate() + 7);
    buckets.push({
      start: ws,
      end: we,
      weekStart: ws.toISOString(),
      minggu: formatShortDate(ws.toISOString()),
      berjalan: i === 0,
      jumlahSetoran: 0,
      berat: 0,
      setoranRp: 0,
      penarikanRp: 0,
    });
  }

  setoranRows.forEach((s) => {
    const dt = getTxDate(s);
    if (!dt) return;
    const d = new Date(dt);
    const b = buckets.find((w) => d >= w.start && d < w.end);
    if (b) {
      b.jumlahSetoran += 1;
      b.berat += Number(s.total_berat || 0);
      b.setoranRp += Number(s.nominal || 0);
    }
  });

  [...pencairanRows, ...tarikTunaiRows].forEach((p) => {
    if (String(p.status || '').toLowerCase() !== 'berhasil') return;
    const dt = getTxDate(p);
    if (!dt) return;
    const d = new Date(dt);
    const b = buckets.find((w) => d >= w.start && d < w.end);
    if (b) {
      b.penarikanRp += Number(p.nominal || 0);
    }
  });

  const trenMingguan = buckets.map(({ start, end, ...rest }) => ({
    ...rest,
    berat: Number(rest.berat.toFixed(2)),
  }));

  // 4. Ringkasan voucher & pencairan
  const voucherTerpakaiCount = setoranRows.filter(
    (s) => Number(s.total_bonus || 0) > 0
  ).length;
  const bonusDibayar = setoranRows.reduce(
    (sum, s) => sum + Number(s.total_bonus || 0),
    0
  );
  const perluPersetujuan =
    pencairanRows.filter((p) =>
      ['diteruskan', 'menunggu_transfer'].includes(
        String(p.status || '').toLowerCase()
      )
    ).length +
    tarikTunaiRows.filter(
      (t) => String(t.status || '').toLowerCase() === 'diproses'
    ).length;

  const rangeStart =
    trenMingguan.length > 0 ? formatFullDate(trenMingguan[0].weekStart) : '-';
  const rangeEnd = formatFullDate(now.toISOString());

  return {
    cabangList,
    aktivitasPengurus,
    voucherDanPencairan: {
      voucher_terpakai: voucherTerpakaiCount,
      bonus_dibayar: bonusDibayar,
      pengajuan_pencairan: pencairanRows.length + tarikTunaiRows.length,
      nominal_pencairan: [...pencairanRows, ...tarikTunaiRows]
        .filter((p) => String(p.status || '').toLowerCase() === 'berhasil')
        .reduce((sum, p) => sum + Number(p.nominal || 0), 0),
      perlu_persetujuan: perluPersetujuan,
    },
    trenMingguan,
    komposisiSampah: [],
    totalBeratPeriode: Number(
      trenMingguan.reduce((s, w) => s + w.berat, 0).toFixed(2)
    ),
    totalSetoranCountPeriode: trenMingguan.reduce(
      (s, w) => s + w.jumlahSetoran,
      0
    ),
    totalSetoranRpPeriode: trenMingguan.reduce((s, w) => s + w.setoranRp, 0),
    totalPenarikanRpPeriode: trenMingguan.reduce(
      (s, w) => s + w.penarikanRp,
      0
    ),
    rangeLabel: `${rangeStart} sampai ${rangeEnd}`,
  };
}

export async function fetchNasabahAdmin(cabangId = 'all') {
  const [cabangRaw, pencairanRaw, tarikTunaiRaw] = await Promise.all([
    fetchCabangAdmin().catch(() => []),
    fetchPencairanAdmin().catch(() => []),
    fetchTarikTunaiAdmin().catch(() => []),
  ]);

  const cabangNameById = new Map(
    cabangRaw.map((c) => [String(c.id_cabang), c.nama_cabang])
  );
  const targetCabangIds =
    cabangId && cabangId !== 'all'
      ? [cabangId]
      : cabangRaw.map((c) => c.id_cabang);

  const setoranRows = filterByCabang(
    await fetchSetoranByCabangIds(targetCabangIds),
    cabangId
  );
  const pencairanRows = filterByCabang(pencairanRaw, cabangId);
  const tarikTunaiRows = filterByCabang(tarikTunaiRaw, cabangId);

  return buildNasabahMapFromTransactions(
    setoranRows,
    pencairanRows,
    tarikTunaiRows,
    cabangNameById
  );
}

export async function updateNasabahStatusAdmin() {
  throw new Error(
    'Perubahan status nasabah saat ini hanya dapat dilakukan melalui akun pengurus cabang terkait.'
  );
}

export async function fetchCabangAdmin() {
  const res = await apiRequest('/cabang', { auth: false });
  return Array.isArray(res?.data) ? res.data : [];
}

export async function fetchPengurusAdmin() {
  const res = await apiRequest('/pengurus');
  return Array.isArray(res?.data) ? res.data : [];
}

export async function createCabangAdmin(payload) {
  return apiRequest('/cabang', {
    method: 'POST',
    body: payload,
  });
}

export async function updateCabangAdmin(idCabang, payload) {
  return apiRequest(`/cabang/${idCabang}`, {
    method: 'PUT',
    body: payload,
  });
}

export async function deactivateCabangAdmin(idCabang) {
  return apiRequest(`/cabang/${idCabang}`, {
    method: 'DELETE',
  });
}

export async function createPengurusAdmin(payload) {
  return apiRequest('/pengurus', {
    method: 'POST',
    body: payload,
  });
}

export async function updatePengurusAdmin(idUser, payload) {
  return apiRequest(`/pengurus/${idUser}`, {
    method: 'PUT',
    body: payload,
  });
}

export async function deactivatePengurusAdmin(idUser) {
  return apiRequest(`/pengurus/${idUser}`, {
    method: 'DELETE',
  });
}

export async function fetchKategoriSampahAdmin() {
  const res = await apiRequest('/kategori-sampah');
  return Array.isArray(res?.data) ? res.data : [];
}

export async function fetchJenisSampahAdmin() {
  const res = await apiRequest('/jenis-sampah');
  return Array.isArray(res?.data) ? res.data : [];
}

export async function createJenisSampahAdmin(payload) {
  return apiRequest('/jenis-sampah', {
    method: 'POST',
    body: payload,
  });
}

export async function updateJenisSampahAdmin(idJenis, payload) {
  return apiRequest(`/jenis-sampah/${idJenis}`, {
    method: 'PUT',
    body: payload,
  });
}

export async function deactivateJenisSampahAdmin(idJenis) {
  return apiRequest(`/jenis-sampah/${idJenis}`, {
    method: 'DELETE',
  });
}

export async function fetchHargaSampahAdmin() {
  const res = await apiRequest('/harga-sampah');
  return Array.isArray(res?.data) ? res.data : [];
}

export async function createHargaSampahAdmin(payload) {
  return apiRequest('/harga-sampah', {
    method: 'POST',
    body: payload,
  });
}

export async function updateHargaSampahAdmin(idHarga, payload) {
  return apiRequest(`/harga-sampah/${idHarga}`, {
    method: 'PUT',
    body: payload,
  });
}

export async function fetchSyaratSampahAdmin() {
  const res = await apiRequest('/syarat-sampah');
  return Array.isArray(res?.data) ? res.data : [];
}

export async function createSyaratSampahAdmin(payload) {
  return apiRequest('/syarat-sampah', {
    method: 'POST',
    body: payload,
  });
}

export async function updateSyaratSampahAdmin(idSyarat, payload) {
  return apiRequest(`/syarat-sampah/${idSyarat}`, {
    method: 'PUT',
    body: payload,
  });
}

export async function deleteSyaratSampahAdmin(idSyarat) {
  return apiRequest(`/syarat-sampah/${idSyarat}`, {
    method: 'DELETE',
  });
}

export async function fetchVoucherAdmin() {
  const res = await apiRequest('/voucher');
  return Array.isArray(res?.data) ? res.data : [];
}

export async function fetchVoucherByIdAdmin(idVoucher) {
  const res = await apiRequest(`/voucher/${idVoucher}`);
  return res?.data || null;
}

export async function createVoucherAdmin(payload) {
  return apiRequest('/voucher', {
    method: 'POST',
    body: payload,
  });
}

export async function updateVoucherAdmin(idVoucher, payload) {
  return apiRequest(`/voucher/${idVoucher}`, {
    method: 'PUT',
    body: payload,
  });
}

export async function deactivateVoucherAdmin(idVoucher) {
  return apiRequest(`/voucher/${idVoucher}`, {
    method: 'DELETE',
  });
}

export async function fetchPencairanAdmin() {
  const res = await apiRequest('/pencairan/admin');
  return Array.isArray(res?.data) ? res.data : [];
}

export async function setujuiPencairanAdmin(idTransaksi, catatan = '') {
  return apiRequest(`/pencairan/${idTransaksi}/setujui`, {
    method: 'PUT',
    body: { catatan: catatan.trim() || undefined },
  });
}

export async function uploadBuktiPencairanAdmin(idTransaksi, file) {
  const formData = new FormData();
  formData.append('bukti', file);
  return apiRequest(`/pencairan/${idTransaksi}/bukti`, {
    method: 'POST',
    body: formData,
  });
}

export async function berhasilPencairanAdmin(idTransaksi, catatan = '') {
  return apiRequest(`/pencairan/${idTransaksi}/berhasil`, {
    method: 'PUT',
    body: { catatan: catatan.trim() || undefined },
  });
}

export async function gagalPencairanAdmin(idTransaksi, catatan = '') {
  return apiRequest(`/pencairan/${idTransaksi}/gagal`, {
    method: 'PUT',
    body: { catatan: catatan.trim() || undefined },
  });
}

export async function fetchTarikTunaiAdmin() {
  const res = await apiRequest('/tarik-tunai/admin');
  return Array.isArray(res?.data) ? res.data : [];
}

export async function verifikasiTarikTunaiAdminApi(idTransaksi, catatan = '') {
  return apiRequest(`/tarik-tunai/${idTransaksi}/verifikasi`, {
    method: 'PUT',
    body: { catatan: catatan.trim() || undefined },
  });
}

export async function fetchLaporanAdmin({ cabangId = 'all', bulan, tahun } = {}) {
  const now = new Date();
  const targetBulan = Number(bulan) || now.getMonth() + 1;
  const targetTahun = Number(tahun) || now.getFullYear();

  const [cabangRaw, pencairanRaw, tarikTunaiRaw] = await Promise.all([
    fetchCabangAdmin().catch(() => []),
    fetchPencairanAdmin().catch(() => []),
    fetchTarikTunaiAdmin().catch(() => []),
  ]);

  const cabangNameById = new Map(
    cabangRaw.map((c) => [String(c.id_cabang), c.nama_cabang])
  );

  const targetCabangIds =
    cabangId && cabangId !== 'all'
      ? [cabangId]
      : cabangRaw.map((c) => c.id_cabang);

  const setoranAll = await fetchSetoranByCabangIds(targetCabangIds);

  const setoranBranch = filterByCabang(setoranAll, cabangId);
  const pencairanBranch = filterByCabang(pencairanRaw, cabangId);
  const tarikTunaiBranch = filterByCabang(tarikTunaiRaw, cabangId);

  const inTargetMonth = (row) => {
    const dt = getTxDate(row);
    if (!dt) return false;
    const d = new Date(dt);
    if (Number.isNaN(d.getTime())) return false;
    return d.getMonth() + 1 === targetBulan && d.getFullYear() === targetTahun;
  };

  const setoranBulan = setoranBranch.filter(
    (s) =>
      inTargetMonth(s) &&
      String(s.status || 'berhasil').toLowerCase() !== 'dibatalkan'
  );
  const pencairanBulan = pencairanBranch.filter(
    (p) =>
      inTargetMonth(p) &&
      String(p.status || '').toLowerCase() === 'berhasil'
  );
  const tarikTunaiBulan = tarikTunaiBranch.filter(
    (t) =>
      inTargetMonth(t) &&
      String(t.status || '').toLowerCase() === 'berhasil'
  );

  // 1. Ringkasan 5 KPI
  const jumlah_setoran = setoranBulan.length;
  const total_berat_kg = Number(
    setoranBulan
      .reduce((sum, s) => sum + Number(s.total_berat || 0), 0)
      .toFixed(2)
  );
  const nilai_setoran = setoranBulan.reduce(
    (sum, s) => sum + Number(s.nominal || 0),
    0
  );
  const total_bonus_voucher = setoranBulan.reduce(
    (sum, s) => sum + Number(s.total_bonus || 0),
    0
  );

  const jumlah_tarik_tunai = tarikTunaiBulan.length;
  const nominal_tarik_tunai = tarikTunaiBulan.reduce(
    (sum, t) => sum + Number(t.nominal || 0),
    0
  );

  const jumlah_pencairan = pencairanBulan.length;
  const nominal_pencairan = pencairanBulan.reduce(
    (sum, p) => sum + Number(p.nominal || 0),
    0
  );

  const saldo_bertambah =
    nilai_setoran - (nominal_tarik_tunai + nominal_pencairan);

  // 2. Rekap harian
  const harianMap = new Map();
  const ensureDay = (dateKey) => {
    if (!harianMap.has(dateKey)) {
      harianMap.set(dateKey, {
        tanggal: dateKey,
        jumlah_setoran: 0,
        total_berat_kg: 0,
        nilai_setoran: 0,
        jumlah_tarik_tunai: 0,
        nominal_tarik_tunai: 0,
        jumlah_pencairan: 0,
        nominal_pencairan: 0,
      });
    }
    return harianMap.get(dateKey);
  };

  setoranBulan.forEach((s) => {
    const key = getLocalDateKey(getTxDate(s));
    if (!key) return;
    const row = ensureDay(key);
    row.jumlah_setoran += 1;
    row.total_berat_kg += Number(s.total_berat || 0);
    row.nilai_setoran += Number(s.nominal || 0);
  });

  tarikTunaiBulan.forEach((t) => {
    const key = getLocalDateKey(getTxDate(t));
    if (!key) return;
    const row = ensureDay(key);
    row.jumlah_tarik_tunai += 1;
    row.nominal_tarik_tunai += Number(t.nominal || 0);
  });

  pencairanBulan.forEach((p) => {
    const key = getLocalDateKey(getTxDate(p));
    if (!key) return;
    const row = ensureDay(key);
    row.jumlah_pencairan += 1;
    row.nominal_pencairan += Number(p.nominal || 0);
  });

  const harian = Array.from(harianMap.values())
    .map((r) => ({
      ...r,
      total_berat_kg: Number(r.total_berat_kg.toFixed(2)),
    }))
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  // 3. Gabungan daftar transaksi periode ini
  const normalizeTx = (row, jenis) => {
    const nominal = Number(row.nominal || 0);
    const biayaAdmin = Number(row.biaya_admin || 0);
    return {
      id_transaksi: row.id_transaksi,
      nomor_transaksi: row.nomor_transaksi || `TX-${row.id_transaksi}`,
      tanggal: getTxDate(row),
      cabang_id: row.cabang_id,
      nama_cabang:
        row.nama_cabang || cabangNameById.get(String(row.cabang_id)) || '-',
      nomor_nasabah:
        row.nomor_nasabah ||
        (row.nasabah_id
          ? `NSB-${String(row.nasabah_id).padStart(4, '0')}`
          : '-'),
      nama_nasabah: row.nama_nasabah || 'Nasabah',
      jenis_transaksi: jenis,
      total_berat: jenis === 'setoran' ? Number(row.total_berat || 0) : 0,
      nominal,
      biaya_admin: biayaAdmin,
      nominal_diterima:
        row.nominal_diterima != null
          ? Number(row.nominal_diterima)
          : Math.max(0, nominal - biayaAdmin),
      catatan: row.catatan || '',
    };
  };

  const transaksi = [
    ...setoranBulan.map((s) => normalizeTx(s, 'setoran')),
    ...tarikTunaiBulan.map((t) => normalizeTx(t, 'tarik_tunai')),
    ...pencairanBulan.map((p) => normalizeTx(p, 'pencairan')),
  ].sort(
    (a, b) => new Date(b.tanggal || 0).getTime() - new Date(a.tanggal || 0).getTime()
  );

  // 4. Ringkasan bonus voucher (dari setoran yang memiliki total_bonus > 0)
  const setoranBerbonus = setoranBulan.filter(
    (s) => Number(s.total_bonus || 0) > 0
  );
  const voucher_terpakai =
    setoranBerbonus.length > 0
      ? [
          {
            kode_voucher: 'VOUCHER',
            nama_voucher: 'Bonus Voucher Setoran',
            jumlah_pakai: setoranBerbonus.length,
            total_bonus: total_bonus_voucher,
          },
        ]
      : [];

  // 5. Rekap saldo nasabah (untuk lembar ke-4 unduhan Excel)
  const saldo_nasabah = buildNasabahMapFromTransactions(
    setoranBranch,
    pencairanBranch,
    tarikTunaiBranch,
    cabangNameById
  );

  return {
    ringkasan: {
      jumlah_setoran,
      total_berat_kg,
      nilai_setoran,
      total_bonus_voucher,
      jumlah_tarik_tunai,
      nominal_tarik_tunai,
      jumlah_pencairan,
      nominal_pencairan,
      saldo_bertambah,
    },
    harian,
    komposisi_sampah: [],
    voucher_terpakai,
    transaksi,
    saldo_nasabah,
  };
}