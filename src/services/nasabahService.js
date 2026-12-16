import { apiRequest } from './api';

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

const CATEGORY_ACCENTS = [
  { match: 'plastik', accentBg: 'bg-emerald-50', accentText: 'text-eco-primary' },
  { match: 'kertas', accentBg: 'bg-amber-50', accentText: 'text-amber-700' },
  { match: 'logam', accentBg: 'bg-gray-100', accentText: 'text-gray-700' },
  { match: 'kaca', accentBg: 'bg-emerald-100/80', accentText: 'text-eco-primary' },
];

function getCategoryAccent(categoryName, index) {
  const lower = String(categoryName || '').toLowerCase();
  const found = CATEGORY_ACCENTS.find((c) => lower.includes(c.match));
  if (found) {
    return { accentBg: found.accentBg, accentText: found.accentText };
  }
  const fallback = CATEGORY_ACCENTS[index % CATEGORY_ACCENTS.length];
  return { accentBg: fallback.accentBg, accentText: fallback.accentText };
}

function toSlug(text, fallbackId) {
  const slug = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return slug || `sampah-${fallbackId}`;
}

function formatRupiah(value) {
  return `Rp${Number(value || 0).toLocaleString('id-ID')}`;
}

function formatDateParts(isoString) {
  const date = isoString ? new Date(isoString) : null;
  if (!date || Number.isNaN(date.getTime())) {
    return { dateText: '-', shortDate: '-', periodMonths: 1, dateObj: null };
  }

  const day = date.getDate();
  const month = MONTH_SHORT[date.getMonth()];
  const year = date.getFullYear();
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');

  const now = new Date();
  const diffMonths =
    (now.getFullYear() - year) * 12 + (now.getMonth() - date.getMonth());

  let periodMonths = 12;
  if (diffMonths <= 1) periodMonths = 1;
  else if (diffMonths <= 3) periodMonths = 3;
  else if (diffMonths <= 6) periodMonths = 6;

  return {
    dateText: `${day} ${month} ${year}, ${hh}.${mm}`,
    shortDate: `${day} ${month} ${year}`,
    periodMonths,
    dateObj: date,
  };
}

function formatDeadline24h(isoString) {
  const base = isoString ? new Date(isoString) : new Date();
  if (Number.isNaN(base.getTime())) return 'Maksimal 1 x 24 jam';
  const deadline = new Date(base.getTime() + 24 * 60 * 60 * 1000);
  return formatDateParts(deadline.toISOString()).dateText;
}

function maskAccountNumber(type, provider, rawNumber) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  const last4 = digits.slice(-4) || '0000';
  if (type === 'ewallet') {
    const prefix = digits.slice(0, 4) || '08xx';
    return `${provider} ${prefix} •••• ${last4}`;
  }
  return `${provider} •••• ${last4}`;
}

function mapWithdrawalStatus(rawStatus) {
  const s = String(rawStatus || '').toLowerCase();
  if (s === 'berhasil') return 'Selesai';
  if (s === 'ditolak') return 'Ditolak';
  if (s === 'gagal') return 'Gagal';
  if (s === 'menunggu_transfer') return 'Menunggu transfer';
  if (s === 'diteruskan') return 'Diteruskan';
  return 'Diproses';
}

function mapRekeningRow(row) {
  const isEwallet = String(row.jenis_rekening || '')
    .toLowerCase()
    .includes('wallet');
  const type = isEwallet ? 'ewallet' : 'bank';
  const provider = row.nama_bank_ewallet || (isEwallet ? 'E-Wallet' : 'Bank');
  const rawNumber = row.nomor_rekening || '';
  const ownerName = row.nama_pemilik || '-';
  const maskedNumber = maskAccountNumber(type, provider, rawNumber);

  const rawStatus = String(row.status_verifikasi || 'menunggu').toLowerCase();
  let status = 'pending';
  let statusLabel = 'Menunggu verifikasi';
  if (rawStatus === 'terverifikasi') {
    status = 'verified';
    statusLabel = 'Terverifikasi';
  } else if (rawStatus === 'ditolak') {
    status = 'rejected';
    statusLabel = 'Ditolak';
  }

  const availableFrom = row.dapat_digunakan_mulai
    ? new Date(row.dapat_digunakan_mulai)
    : null;
  const isInCooldown = Boolean(
    status === 'verified' &&
      availableFrom &&
      !Number.isNaN(availableFrom.getTime()) &&
      availableFrom > new Date()
  );

  const fee = isEwallet ? 1000 : 2500;
  const typeLabel = isEwallet ? 'E-wallet' : 'Rekening bank';
  const dateInfo = formatDateParts(
    row.tanggal_verifikasi || row.updated_at || row.created_at
  );

  let subtitleProfile = `${typeLabel}, atas nama ${ownerName}.`;
  if (status === 'verified') {
    subtitleProfile +=
      dateInfo.shortDate !== '-'
        ? ` Diverifikasi ${dateInfo.shortDate}`
        : ' Terverifikasi';
  } else if (status === 'rejected') {
    subtitleProfile += ' Ditolak pengurus cabang';
  } else {
    subtitleProfile +=
      dateInfo.dateText !== '-'
        ? ` Diajukan ${dateInfo.dateText}`
        : ' Menunggu verifikasi';
  }

  let subtitleWithdraw = `${typeLabel}. Bisa dipakai setelah diverifikasi pengurus cabang.`;
  if (status === 'verified') {
    subtitleWithdraw = isInCooldown
      ? `${typeLabel} atas nama ${ownerName}. Mulai dapat dipakai ${formatDateParts(row.dapat_digunakan_mulai).dateText}.`
      : `${typeLabel} atas nama ${ownerName}. Biaya ${formatRupiah(fee)}.`;
  } else if (status === 'rejected') {
    subtitleWithdraw = `${typeLabel} ditolak. Perbarui data atau ajukan rekening lain.`;
  }

  const rekeningId = row.id_rekening ?? row.id ?? null;

  return {
    id: String(rekeningId ?? `acc-${Date.now()}`),
    rekeningId,
    type,
    provider,
    maskedNumber,
    rawNumber,
    ownerName,
    status,
    statusLabel,
    fee,
    dapatDigunakanMulai: row.dapat_digunakan_mulai || null,
    subtitleProfile,
    subtitleWithdraw,
  };
}

function mapWithdrawalRowToReceipt(row, fallbackBranch = 'Cabang EcoSetor') {
  const isCash = row.jenis_transaksi === 'tarik_tunai';
  const isEwallet = String(row.jenis_rekening || '')
    .toLowerCase()
    .includes('wallet');
  const masked = !isCash
    ? maskAccountNumber(
        isEwallet ? 'ewallet' : 'bank',
        row.nama_bank_ewallet || (isEwallet ? 'E-Wallet' : 'Bank'),
        row.nomor_rekening || ''
      )
    : 'Tunai di cabang';

  const branchName = row.nama_cabang || fallbackBranch;
  const createdAt = row.tanggal_transaksi || row.created_at;
  const { dateText } = formatDateParts(createdAt);

  const amount = Number(row.nominal || 0);
  const fee = Number(row.biaya_admin || 0);
  const received = Number(row.nominal_diterima ?? Math.max(0, amount - fee));
  const remainingSaldo = Number(
    row.saldo_tersedia_setelah_pengajuan ?? row.saldo_sesudah ?? 0
  );

  return {
    id: row.nomor_transaksi || `TX-${row.id_transaksi}`,
    transaksiId: row.id_transaksi,
    type: isCash ? 'cash' : 'bank',
    destinationLabel: isCash
      ? `Tunai di ${branchName}`
      : `${masked}${row.nama_pemilik ? ` a.n. ${row.nama_pemilik}` : ''}`,
    shortDestination: isCash ? 'Tunai di cabang' : masked,
    amount,
    fee,
    received,
    remainingSaldo,
    submittedAt: dateText,
    deadlineAt: formatDeadline24h(createdAt),
    status: mapWithdrawalStatus(row.status),
    rawStatus: row.status,
    catatan: row.catatan || '',
    buktiUrl: row.file_bukti || null,
  };
}

function formatVoucherBonus(row) {
  const nilai = Number(row.nilai_bonus || 0);
  const maxBonus = row.maksimal_bonus ? Number(row.maksimal_bonus) : null;
  const isPercent = row.jenis_bonus === 'persentase';

  const badgeValue = isPercent ? `${nilai}%` : formatRupiah(nilai);
  const categoryText = row.nama_kategori
    ? `sampah ${row.nama_kategori.toLowerCase()}`
    : 'setoran sampah';

  let defaultDesc = '';
  if (isPercent) {
    defaultDesc = `Bonus ${nilai}% dari nilai ${categoryText}`;
    if (maxBonus) defaultDesc += `, maksimal ${formatRupiah(maxBonus)}`;
  } else {
    defaultDesc = `Tambahan saldo ${formatRupiah(nilai)}`;
  }

  return {
    badgeValue,
    description: row.deskripsi || defaultDesc,
  };
}

function formatVoucherRequirement(row) {
  const minWeight = Number(row.minimal_berat || 0);
  const catLower = row.nama_kategori ? row.nama_kategori.toLowerCase() : 'sampah';

  if (row.cara_dapat === 'otomatis' && minWeight > 0) {
    return `Total setoran ${minWeight.toLocaleString('id-ID')} kg ${row.nama_kategori ? `${catLower} ` : ''}dalam satu bulan`;
  }
  if (minWeight > 0) {
    return `Minimal ${minWeight.toLocaleString('id-ID')} kg ${catLower} dalam satu setoran`;
  }
  return row.nama_kategori
    ? `Berlaku untuk setoran kategori ${row.nama_kategori}`
    : 'Berlaku untuk semua kategori sampah';
}

function mapVouchers(katalogRows = [], sayaRows = []) {
  const mine = [];
  const claimable = [];
  const history = [];

  sayaRows.forEach((row) => {
    const { badgeValue, description } = formatVoucherBonus(row);
    const status = String(row.status || '').toLowerCase();
    const klaimDate = formatDateParts(row.tanggal_klaim).shortDate;
    const expiryDate = formatDateParts(row.tanggal_kedaluwarsa).shortDate;

    if (status === 'aktif') {
      const footerParts = [];
      if (klaimDate !== '-') footerParts.push(`Diklaim ${klaimDate}.`);
      if (expiryDate !== '-') footerParts.push(`Berlaku sampai ${expiryDate}.`);

      mine.push({
        id: String(row.id_voucher_nasabah),
        voucherNasabahId: row.id_voucher_nasabah,
        voucherId: row.voucher_id,
        code: row.kode_voucher,
        category: row.nama_kategori || 'Semua',
        badgeValue,
        badgeSub: 'bonus',
        variant: 'solidGreen',
        title: row.nama_voucher,
        statusLabel: 'Aktif',
        description,
        requirement: formatVoucherRequirement(row),
        footerText: footerParts.join(' ') || 'Voucher aktif siap digunakan.',
        shortExpiry:
          expiryDate !== '-'
            ? `Berlaku sampai ${expiryDate}`
            : 'Tanpa batas kedaluwarsa',
        shortValue: badgeValue,
      });
    } else {
      const isExpired = status === 'kedaluwarsa';
      history.push({
        id: String(row.id_voucher_nasabah),
        voucherId: row.voucher_id,
        title: row.nama_voucher,
        subtitle: isExpired
          ? `Kedaluwarsa${expiryDate !== '-' ? ` pada ${expiryDate}` : ''}`
          : `Sudah digunakan${klaimDate !== '-' ? ` (diklaim ${klaimDate})` : ''}`,
        bonusAmount: isExpired
          ? 0
          : row.jenis_bonus === 'nominal_tetap'
            ? Number(row.nilai_bonus || 0)
            : Number(row.maksimal_bonus || 0),
        status,
      });
    }
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  katalogRows.forEach((row) => {
    const { badgeValue, description } = formatVoucherBonus(row);
    const startDate = row.tanggal_mulai ? new Date(row.tanggal_mulai) : null;
    const startText = formatDateParts(row.tanggal_mulai).shortDate;
    const endText = formatDateParts(row.tanggal_selesai).shortDate;

    if (row.cara_dapat === 'otomatis') {
      if (row.sudah_dimiliki) return;
      const current = Number(row.berat_terkumpul || 0);
      const target = Number(row.target_berat || row.minimal_berat || 0);

      mine.push({
        id: `auto-${row.id_voucher}`,
        voucherId: row.id_voucher,
        code: row.kode_voucher,
        category: row.nama_kategori || 'Semua',
        badgeValue,
        badgeSub: 'bonus',
        variant: 'softGreen',
        title: row.nama_voucher,
        statusLabel: 'Berjalan',
        description,
        requirement: formatVoucherRequirement(row),
        progressCurrent: current,
        progressTarget: target,
        footerText: `Otomatis. Bulan ini terkumpul ${current.toLocaleString('id-ID')} kg dari ${target.toLocaleString('id-ID')} kg.`,
        shortExpiry: endText !== '-' ? `Berlaku sampai ${endText}` : 'Program bulanan',
        shortValue: badgeValue,
      });
      return;
    }

    if (row.sudah_dimiliki) return;

    const isUpcoming = Boolean(startDate && startDate > today);
    const sisaKuota =
      row.sisa_kuota !== null && row.sisa_kuota !== undefined
        ? Number(row.sisa_kuota)
        : null;
    const isOutOfQuota = sisaKuota !== null && sisaKuota <= 0;
    const canClaim = !isUpcoming && !isOutOfQuota;

    let periodText = 'Berlaku sekarang';
    if (startText !== '-' && endText !== '-') {
      periodText = `Berlaku ${startText} sampai ${endText}`;
    } else if (endText !== '-') {
      periodText = `Berlaku sampai ${endText}`;
    }
    if (sisaKuota !== null) {
      periodText += ` · Sisa kuota ${sisaKuota}`;
    }

    claimable.push({
      id: String(row.id_voucher),
      voucherId: row.id_voucher,
      code: row.kode_voucher,
      category: row.nama_kategori || 'Semua',
      badgeValue,
      badgeSub: 'bonus',
      variant: canClaim ? 'softYellow' : 'softGray',
      title: row.nama_voucher,
      upcomingBadge: isUpcoming
        ? `Mulai ${startText}`
        : isOutOfQuota
          ? 'Kuota habis'
          : undefined,
      description,
      requirement: formatVoucherRequirement(row),
      footerText: periodText,
      canClaim,
      shortExpiry:
        endText !== '-' ? `Berlaku sampai ${endText}` : 'Selama kuota tersedia',
      shortValue: badgeValue,
    });
  });

  return { mine, claimable, history };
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

function buildShortTag(text) {
  const firstClause = String(text || '').split(/[.,;]/)[0].trim();
  if (!firstClause) return '';
  return firstClause.length > 26
    ? `${firstClause.slice(0, 24).trim()}…`
    : firstClause;
}

function mapWasteCatalog({
  kategoriRows,
  jenisRows,
  hargaRows,
  syaratRows,
  vouchers,
}) {
  const activeJenisRows = jenisRows.filter((j) => j.status_aktif !== false);

  const hargaByJenis = new Map();
  hargaRows.forEach((h) => {
    const list = hargaByJenis.get(h.jenis_sampah_id) || [];
    list.push(h);
    hargaByJenis.set(h.jenis_sampah_id, list);
  });

  const syaratByJenis = new Map();
  syaratRows.forEach((s) => {
    const list = syaratByJenis.get(s.jenis_sampah_id) || [];
    list.push(s);
    syaratByJenis.set(s.jenis_sampah_id, list);
  });

  const activeCountByKategori = new Map();
  activeJenisRows.forEach((j) => {
    activeCountByKategori.set(
      j.kategori_id,
      (activeCountByKategori.get(j.kategori_id) || 0) + 1
    );
  });

  const activeVouchers = [
    ...(vouchers?.mine || []),
    ...(vouchers?.claimable || []),
  ];

  const wasteCategories = kategoriRows.map((k, idx) => {
    const count =
      activeCountByKategori.get(k.id_kategori) ??
      Number(k.jumlah_jenis_sampah || 0);
    const baseDesc = (k.deskripsi || '').trim();
    const description = baseDesc
      ? `${baseDesc.replace(/\.$/, '')}. ${count} jenis.`
      : `${count} jenis sampah tersedia.`;

    const matchedVoucher = activeVouchers.find(
      (v) =>
        v.category &&
        v.category.toLowerCase() === String(k.nama_kategori || '').toLowerCase()
    );

    return {
      id: k.id_kategori,
      name: k.nama_kategori,
      description,
      voucherNotice: matchedVoucher ? `${matchedVoucher.title} berlaku` : null,
      ...getCategoryAccent(k.nama_kategori, idx),
    };
  });

  const wasteItems = activeJenisRows.map((j) => {
    const activeHarga = pickActiveHarga(
      hargaByJenis.get(j.id_jenis_sampah) || []
    );
    const syaratList = syaratByJenis.get(j.id_jenis_sampah) || [];

    const accepted = [];
    const rejected = [];
    const prepSteps = [];
    const notes = [];

    syaratList.forEach((s) => {
      const jenisSyarat = String(s.jenis_syarat || '').toLowerCase().trim();
      const desc = (s.deskripsi || '').trim();
      if (!desc) return;

      if (
        jenisSyarat.includes('tolak') ||
        jenisSyarat.includes('larang') ||
        jenisSyarat.includes('tidak') ||
        jenisSyarat === 'rejected'
      ) {
        rejected.push(desc);
      } else if (
        jenisSyarat.includes('persiapan') ||
        jenisSyarat.includes('langkah') ||
        jenisSyarat.includes('cara') ||
        jenisSyarat.includes('prep')
      ) {
        prepSteps.push(desc);
      } else if (
        jenisSyarat.includes('catat') ||
        jenisSyarat.includes('note') ||
        jenisSyarat.includes('info') ||
        jenisSyarat.includes('tambahan')
      ) {
        notes.push(desc);
      } else {
        accepted.push(desc);
      }
    });

    const tags = accepted.slice(0, 3).map(buildShortTag).filter(Boolean);
    if (tags.length === 0 && j.klasifikasi) {
      tags.push(j.klasifikasi);
    }

    const effectiveDate = activeHarga?.berlaku_mulai
      ? formatDateParts(activeHarga.berlaku_mulai).shortDate
      : '-';

    return {
      id: j.id_jenis_sampah,
      kategoriId: j.kategori_id,
      slug: toSlug(j.nama_jenis, j.id_jenis_sampah),
      name: j.nama_jenis,
      category: j.nama_kategori,
      classification: j.klasifikasi || '-',
      subtitle: j.deskripsi || j.klasifikasi || j.nama_kategori,
      pricePerKg: Number(activeHarga?.harga_per_kg || 0),
      effectiveDate,
      tags,
      accepted: accepted.length
        ? accepted
        : ['Kondisi bersih, kering, dan sudah dipilah.'],
      rejected: rejected.length
        ? rejected
        : ['Sampah kotor, basah, atau tercampur limbah B3.'],
      extraNote: notes.join(' ') || '',
      prepSteps: prepSteps.length
        ? prepSteps
        : [
            'Bersihkan dan keringkan sampah sebelum dibawa ke cabang.',
            'Pisahkan sesuai kategorinya agar penimbangan lebih cepat.',
          ],
      myStats: { weightKg: 0, totalRp: 0, period: '3 bulan terakhir' },
    };
  });

  return { wasteCategories, wasteItems };
}

function mapMutasiToTransaction(row, withdrawalDetail, branchName) {
  const nominal = Number(row.nominal || 0);
  const isIncoming = row.jenis_mutasi === 'masuk';
  const jenis = String(row.jenis_transaksi || '').toLowerCase();
  const rawTxStatus = String(row.status_transaksi || '').toLowerCase();
  const { dateText, shortDate, periodMonths, dateObj } = formatDateParts(
    row.tanggal_mutasi
  );

  const isSetoran = jenis === 'setoran' || (isIncoming && jenis !== 'pencairan');
  const isValidSetoran =
    jenis === 'setoran' && isIncoming && rawTxStatus !== 'ditolak';
  const isTarikTunai = jenis === 'tarik_tunai';

  let kindLabel = isIncoming ? 'Mutasi masuk' : 'Mutasi keluar';
  let title = row.keterangan || 'Mutasi saldo';

  if (jenis === 'setoran') {
    kindLabel = 'Setoran';
    title = 'Setoran sampah';
  } else if (isTarikTunai) {
    kindLabel = 'Tarik tunai';
    title = 'Tarik tunai di cabang';
  } else if (jenis === 'pencairan' && !isIncoming) {
    kindLabel = 'Ke rekening';
    title = 'Pencairan ke rekening';
  } else if (jenis === 'pencairan' && isIncoming) {
    kindLabel = 'Pengembalian';
    title = 'Pengembalian dana pencairan';
  }

  const receiptInfo =
    withdrawalDetail && !isIncoming
      ? mapWithdrawalRowToReceipt(withdrawalDetail, branchName)
      : null;

  const statusLabel = receiptInfo
    ? receiptInfo.status
    : isSetoran
      ? 'Tercatat'
      : 'Selesai';

  const keterangan = receiptInfo
    ? `${receiptInfo.shortDestination}${statusLabel !== 'Selesai' ? ` (${statusLabel})` : ''}`
    : row.keterangan || kindLabel;

  return {
    id: row.nomor_transaksi || `MUT-${row.id_mutasi}`,
    mutasiId: row.id_mutasi,
    transaksiId: row.transaksi_id,
    jenisTransaksi: jenis,
    isIncoming,
    rawTxStatus,
    type: isSetoran || (jenis === 'pencairan' && isIncoming) ? 'setoran' : 'pencairan',
    subType: isSetoran ? undefined : isTarikTunai ? 'cash' : 'bank',
    kindLabel,
    title,
    dateText,
    shortDate,
    periodMonths,
    rawDate: dateObj,
    subtitle: `${dateText} · ${keterangan}`,
    detailText: receiptInfo
      ? isTarikTunai
        ? receiptInfo.destinationLabel
        : `Ke rekening ${receiptInfo.shortDestination}`
      : row.keterangan || kindLabel,
    destinationLabel: receiptInfo ? receiptInfo.destinationLabel : keterangan,
    weightKg: isValidSetoran ? Number(row.total_berat || 0) : 0,
    itemsSubtotal: isValidSetoran
      ? Number(row.total_nilai_sampah || nominal)
      : isIncoming
        ? nominal
        : 0,
    bonusAmount: isValidSetoran ? Number(row.total_bonus || 0) : 0,
    bonusVoucher: null,
    fee: receiptInfo ? receiptInfo.fee : 0,
    receivedAmount: receiptInfo ? receiptInfo.received : nominal,
    amount: isIncoming ? nominal : -Math.abs(nominal),
    balanceBefore: Number(row.saldo_sebelum || 0),
    balanceAfter: Number(row.saldo_sesudah || 0),
    status: rawTxStatus === 'ditolak' ? 'Dibatalkan' : statusLabel,
    buktiUrl: receiptInfo?.buktiUrl || null,
    recordedBy: jenis === 'pencairan' ? 'Admin Pusat' : 'Pengurus Cabang',
    recordedRole: jenis === 'pencairan' ? 'Admin' : 'Pengurus',
    items: [],
  };
}

function mapPendingWithdrawalToTransaction(row, branchName) {
  const receipt = mapWithdrawalRowToReceipt(row, branchName);
  const createdAt = row.tanggal_transaksi || row.created_at;
  const { dateText, shortDate, periodMonths, dateObj } =
    formatDateParts(createdAt);
  const isCash = row.jenis_transaksi === 'tarik_tunai';

  return {
    id: receipt.id,
    transaksiId: row.id_transaksi,
    type: 'pencairan',
    subType: isCash ? 'cash' : 'bank',
    kindLabel: isCash ? 'Tarik tunai' : 'Ke rekening',
    title: isCash ? 'Tarik tunai di cabang' : 'Pencairan ke rekening',
    dateText,
    shortDate,
    periodMonths,
    rawDate: dateObj,
    subtitle: `${dateText} · ${receipt.shortDestination} (${receipt.status})`,
    detailText: isCash
      ? receipt.destinationLabel
      : `Ke rekening ${receipt.shortDestination}`,
    destinationLabel: receipt.destinationLabel,
    weightKg: 0,
    itemsSubtotal: 0,
    bonusAmount: 0,
    bonusVoucher: null,
    fee: receipt.fee,
    receivedAmount: receipt.received,
    amount: -Math.abs(receipt.amount),
    balanceBefore: Number(row.saldo_sebelum || 0),
    balanceAfter: Number(row.saldo_sesudah || 0),
    status: receipt.status,
    buktiUrl: receipt.buktiUrl,
    recordedBy: isCash ? 'Pengurus Cabang' : 'Admin Pusat',
    recordedRole: isCash ? 'Pengurus' : 'Admin',
    items: [],
  };
}

function buildMonthlyDeposits(transactions) {
  const now = new Date();
  const buckets = [];

  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    buckets.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      month: MONTH_SHORT[d.getMonth()],
      year: d.getFullYear(),
      sublabel: i === 0 ? 'berjalan' : undefined,
      kg: 0,
      count: 0,
      isCurrent: i === 0,
    });
  }

  const bucketMap = new Map(buckets.map((b) => [b.key, b]));

  transactions.forEach((tx) => {
    if (
      tx.jenisTransaksi !== 'setoran' ||
      !tx.isIncoming ||
      tx.rawTxStatus === 'ditolak' ||
      !tx.rawDate
    ) {
      return;
    }
    const key = `${tx.rawDate.getFullYear()}-${tx.rawDate.getMonth()}`;
    const bucket = bucketMap.get(key);
    if (bucket) {
      bucket.count += 1;
      bucket.kg = Number((bucket.kg + Number(tx.weightKg || 0)).toFixed(2));
    }
  });

  return buckets.map(({ key, ...rest }) => rest);
}

export async function fetchNasabahVouchers() {
  const [katalogRes, sayaRes] = await Promise.all([
    apiRequest('/voucher/katalog').catch(() => null),
    apiRequest('/voucher/saya').catch(() => null),
  ]);

  const katalogRows = Array.isArray(katalogRes?.data) ? katalogRes.data : [];
  const sayaRows = Array.isArray(sayaRes?.data) ? sayaRes.data : [];
  return mapVouchers(katalogRows, sayaRows);
}

export async function fetchNasabahBootstrap(user) {
  const [
    saldoRes,
    riwayatRes,
    cabangRes,
    kategoriRes,
    jenisRes,
    hargaRes,
    syaratRes,
    rekeningRes,
    katalogVoucherRes,
    voucherSayaRes,
    pencairanRes,
    tarikTunaiRes,
  ] = await Promise.all([
    apiRequest('/saldo'),
    apiRequest('/saldo/riwayat?limit=100&offset=0'),
    user?.cabang_id
      ? apiRequest(`/cabang/${user.cabang_id}`, { auth: false }).catch(() => null)
      : Promise.resolve(null),
    apiRequest('/kategori-sampah').catch(() => null),
    apiRequest('/jenis-sampah').catch(() => null),
    apiRequest('/harga-sampah').catch(() => null),
    apiRequest('/syarat-sampah').catch(() => null),
    apiRequest('/rekening').catch(() => null),
    apiRequest('/voucher/katalog').catch(() => null),
    apiRequest('/voucher/saya').catch(() => null),
    apiRequest('/pencairan').catch(() => null),
    apiRequest('/tarik-tunai').catch(() => null),
  ]);

  const saldoData = saldoRes?.data || {};
  const riwayatRows = Array.isArray(riwayatRes?.data) ? riwayatRes.data : [];
  const cabangData = cabangRes?.data || null;

  const kategoriRows = Array.isArray(kategoriRes?.data) ? kategoriRes.data : [];
  const jenisRows = Array.isArray(jenisRes?.data) ? jenisRes.data : [];
  const hargaRows = Array.isArray(hargaRes?.data) ? hargaRes.data : [];
  const syaratRows = Array.isArray(syaratRes?.data) ? syaratRes.data : [];
  const rekeningRows = Array.isArray(rekeningRes?.data) ? rekeningRes.data : [];
  const katalogVoucherRows = Array.isArray(katalogVoucherRes?.data)
    ? katalogVoucherRes.data
    : [];
  const voucherSayaRows = Array.isArray(voucherSayaRes?.data)
    ? voucherSayaRes.data
    : [];
  const pencairanRows = Array.isArray(pencairanRes?.data) ? pencairanRes.data : [];
  const tarikTunaiRows = Array.isArray(tarikTunaiRes?.data)
    ? tarikTunaiRes.data
    : [];

  const allWithdrawalRows = [...pencairanRows, ...tarikTunaiRows];
  const branchName =
    cabangData?.nama_cabang ||
    allWithdrawalRows[0]?.nama_cabang ||
    'Cabang EcoSetor';

  const withdrawalByTransaksiId = new Map();
  const withdrawalsMap = {};
  allWithdrawalRows.forEach((row) => {
    withdrawalByTransaksiId.set(row.id_transaksi, row);
    const receipt = mapWithdrawalRowToReceipt(row, branchName);
    withdrawalsMap[receipt.id] = receipt;
  });

  const mutasiTransaksiIds = new Set();
  const mappedMutasi = riwayatRows.map((row) => {
    mutasiTransaksiIds.add(row.transaksi_id);
    return mapMutasiToTransaction(
      row,
      withdrawalByTransaksiId.get(row.transaksi_id),
      branchName
    );
  });

  // Pengajuan tarik tunai berstatus 'diajukan' belum masuk mutasi_saldo, tetap tampilkan di riwayat
  const pendingWithdrawals = allWithdrawalRows
    .filter((row) => !mutasiTransaksiIds.has(row.id_transaksi))
    .map((row) => mapPendingWithdrawalToTransaction(row, branchName));

  const transactions = [...pendingWithdrawals, ...mappedMutasi].sort((a, b) => {
    const timeA = a.rawDate ? a.rawDate.getTime() : 0;
    const timeB = b.rawDate ? b.rawDate.getTime() : 0;
    return timeB - timeA;
  });

  const vouchers = mapVouchers(katalogVoucherRows, voucherSayaRows);
  const accounts = rekeningRows.map(mapRekeningRow);

  const { wasteCategories, wasteItems } = mapWasteCatalog({
    kategoriRows,
    jenisRows,
    hargaRows,
    syaratRows,
    vouchers,
  });

  const saldoTersedia = Number(saldoData.saldo_tersedia || 0);
  const saldoTertahan = Number(saldoData.saldo_tertahan || 0);
  const saldoBukuBesar = Number(saldoData.saldo_buku_besar || 0);

  const oldestTx = transactions[transactions.length - 1];
  const latestTx = transactions[0];
  const nomorNasabah =
    user?.nomor_nasabah ||
    allWithdrawalRows[0]?.nomor_nasabah ||
    (saldoData.nasabah_id
      ? `NSB-${String(saldoData.nasabah_id).padStart(4, '0')}`
      : '-');

  let saldoNote = 'Belum ada transaksi tercatat.';
  if (saldoTertahan > 0) {
    saldoNote = `${formatRupiah(saldoTertahan)} sedang tertahan untuk pengajuan tarik tunai.`;
  } else if (latestTx) {
    saldoNote = `Transaksi terakhir: ${latestTx.title} (${latestTx.shortDate}).`;
  }

  return {
    profile: {
      id: String(user?.id_user || user?.id || ''),
      nasabahId: saldoData.nasabah_id || null,
      displayName: user?.nama_lengkap || user?.name || 'Nasabah',
      fullName: user?.nama_lengkap || user?.name || 'Nasabah',
      nomorNasabah,
      address: cabangData?.alamat || '-',
      shortAddress: cabangData?.alamat || '-',
      phone: cabangData?.nomor_telepon || '-',
      username: user?.username || '-',
      branchId: user?.cabang_id ? String(user.cabang_id) : '',
      branchName,
      branchOpenUntil:
        cabangData?.status_aktif !== false
          ? `${branchName} aktif melayani setoran`
          : `${branchName} sedang nonaktif`,
      status: 'Terverifikasi',
      joinedAt: '-',
      saldo: saldoTersedia,
      saldoBukuBesar,
      saldoTertahan,
      saldoAwalPeriode: oldestTx ? oldestTx.balanceBefore : saldoTersedia,
      saldoNote,
    },
    monthlyDeposits: buildMonthlyDeposits(transactions),
    transactions,
    wasteCategories,
    wasteItems,
    accounts,
    vouchers,
    withdrawals: withdrawalsMap,
  };
}

export async function submitClaimVoucher(voucherId) {
  return apiRequest(`/voucher/${voucherId}/klaim`, {
    method: 'POST',
  });
}

export async function submitAddAccount(payload) {
  const { type, provider, number, ownerName } = payload;

  const res = await apiRequest('/rekening', {
    method: 'POST',
    body: {
      jenis_rekening: type === 'ewallet' ? 'e_wallet' : 'bank',
      nama_bank_ewallet: provider.trim(),
      nomor_rekening: number.trim(),
      nama_pemilik: ownerName.trim(),
    },
  });

  return mapRekeningRow(res?.data || {});
}

export async function submitCreatePin({ pin, confirmPin }) {
  return apiRequest('/pin', {
    method: 'POST',
    body: {
      pin,
      konfirmasi_pin: confirmPin,
    },
  });
}

export async function submitUpdatePin({ oldPin, newPin, confirmPin }) {
  return apiRequest('/pin', {
    method: 'PUT',
    body: {
      pin_lama: oldPin,
      pin_baru: newPin,
      konfirmasi_pin: confirmPin,
    },
  });
}

export async function submitChangePassword({
  oldPassword,
  newPassword,
  confirmPassword,
}) {
  return apiRequest('/auth/change-password', {
    method: 'PUT',
    body: {
      password_lama: oldPassword,
      password_baru: newPassword,
      konfirmasi_password: confirmPassword,
    },
  });
}

export async function submitWithdrawal({
  method,
  amount,
  pin,
  currentSaldo,
  branchName = 'Cabang EcoSetor',
}) {
  const isCash = method.id === 'cash' || method.type === 'cash';
  const nominal = Number(amount);

  const res = isCash
    ? await apiRequest('/tarik-tunai', {
        method: 'POST',
        body: { nominal, pin },
      })
    : await apiRequest('/pencairan', {
        method: 'POST',
        body: {
          rekening_id: Number(method.rekeningId || method.id),
          nominal,
          pin,
        },
      });

  const tx = res?.data || {};
  const createdAt = tx.created_at || tx.tanggal_transaksi || new Date().toISOString();
  const fee = Number(tx.biaya_admin ?? (isCash ? 0 : method.fee || 0));
  const received = Number(tx.nominal_diterima ?? Math.max(0, nominal - fee));
  const remainingSaldo = isCash
    ? Number(tx.saldo_tersedia_setelah_pengajuan ?? Math.max(0, currentSaldo - nominal))
    : Number(tx.saldo_sesudah ?? Math.max(0, currentSaldo - nominal));

  return {
    id: tx.nomor_transaksi || `TX-${tx.id_transaksi || Date.now()}`,
    transaksiId: tx.id_transaksi || null,
    type: isCash ? 'cash' : 'bank',
    destinationLabel: isCash
      ? `Tunai di ${branchName}`
      : `${method.maskedNumber} a.n. ${method.ownerName}`,
    shortDestination: isCash ? 'Tunai di cabang' : method.maskedNumber,
    amount: Number(tx.nominal ?? nominal),
    fee,
    received,
    remainingSaldo,
    submittedAt: formatDateParts(createdAt).dateText,
    deadlineAt: formatDeadline24h(createdAt),
    status: mapWithdrawalStatus(tx.status || 'diajukan'),
    rawStatus: tx.status || 'diajukan',
    catatan: tx.catatan || '',
  };
}