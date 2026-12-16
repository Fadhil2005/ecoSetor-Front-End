import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileSpreadsheet,
  FileText,
  MapPin,
  Calendar,
  Scale,
  Coins,
  Wallet,
  CreditCard,
  TrendingUp,
  ChevronRight,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  fetchCabangAdmin,
  fetchLaporanAdmin,
} from '../../services/adminPusatService';
import { formatRupiah } from '../../utils/formatters';

const BULAN_NAMA = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function buildPeriodeOptions() {
  const options = [];
  const now = new Date();
  for (let i = 0; i < 12; i += 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const bulan = d.getMonth() + 1;
    const tahun = d.getFullYear();
    const lastDay =
      i === 0
        ? now.getDate()
        : new Date(tahun, bulan, 0).getDate();
    options.push({
      key: `${tahun}-${String(bulan).padStart(2, '0')}`,
      bulan,
      tahun,
      label: `${BULAN_NAMA[bulan - 1]} ${tahun} (1 s.d. ${lastDay} ${BULAN_NAMA[bulan - 1].slice(0, 3)})`,
      shortLabel: `${BULAN_NAMA[bulan - 1]} ${tahun}`,
    });
  }
  return options;
}

function formatBerat(kg) {
  return `${Number(kg || 0).toLocaleString('id-ID', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  })} kg`;
}

function formatTanggalHari(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

function formatTanggalWaktu(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(d);
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildWorksheetXml(name, headers, rows) {
  const headerCells = headers
    .map(
      (h) =>
        `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`
    )
    .join('');

  const bodyRows = rows
    .map((row) => {
      const cells = row
        .map((cell) => {
          const isNum = typeof cell === 'number' && Number.isFinite(cell);
          return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${escapeXml(
            cell
          )}</Data></Cell>`;
        })
        .join('');
      return `<Row>${cells}</Row>`;
    })
    .join('');

  return `<Worksheet ss:Name="${escapeXml(name.slice(0, 31))}"><Table><Row>${headerCells}</Row>${bodyRows}</Table></Worksheet>`;
}

const JENIS_LABEL = {
  setoran: 'Setoran Sampah',
  tarik_tunai: 'Tarik Tunai',
  pencairan: 'Pencairan Rekening/E-Wallet',
};

export default function Laporan() {
  const periodeOptions = useMemo(() => buildPeriodeOptions(), []);

  const [cabangList, setCabangList] = useState([]);
  const [cabangId, setCabangId] = useState('all');
  const [periodeKey, setPeriodeKey] = useState(periodeOptions[0].key);
  const [jenisTransaksi, setJenisTransaksi] = useState('Semua');

  const [laporan, setLaporan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const selectedPeriode = useMemo(
    () =>
      periodeOptions.find((p) => p.key === periodeKey) || periodeOptions[0],
    [periodeOptions, periodeKey]
  );

  const selectedCabangNama = useMemo(() => {
    if (cabangId === 'all') return 'Semua Cabang';
    return (
      cabangList.find((c) => String(c.id_cabang) === String(cabangId))
        ?.nama_cabang || 'Cabang Terpilih'
    );
  }, [cabangList, cabangId]);

  useEffect(() => {
    fetchCabangAdmin()
      .then((rows) => setCabangList(rows))
      .catch(() => {});
  }, []);

  const loadLaporan = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchLaporanAdmin({
        cabangId,
        bulan: selectedPeriode.bulan,
        tahun: selectedPeriode.tahun,
      });
      setLaporan(data);
    } catch (err) {
      setError(err.message || 'Gagal memuat data laporan.');
    } finally {
      setLoading(false);
    }
  }, [cabangId, selectedPeriode]);

  useEffect(() => {
    loadLaporan();
  }, [loadLaporan]);

  const ringkasan = laporan?.ringkasan || {
    jumlah_setoran: 0,
    total_berat_kg: 0,
    nilai_setoran: 0,
    total_bonus_voucher: 0,
    jumlah_tarik_tunai: 0,
    nominal_tarik_tunai: 0,
    jumlah_pencairan: 0,
    nominal_pencairan: 0,
    saldo_bertambah: 0,
  };

  const harianFiltered = useMemo(() => {
    const rows = laporan?.harian || [];
    if (jenisTransaksi === 'Setoran') {
      return rows.filter((r) => Number(r.jumlah_setoran || 0) > 0);
    }
    if (jenisTransaksi === 'Pencairan') {
      return rows.filter(
        (r) =>
          Number(r.jumlah_tarik_tunai || 0) > 0 ||
          Number(r.jumlah_pencairan || 0) > 0
      );
    }
    return rows;
  }, [laporan, jenisTransaksi]);

  const totalsHarian = useMemo(() => {
    return harianFiltered.reduce(
      (acc, r) => ({
        setoran: acc.setoran + Number(r.jumlah_setoran || 0),
        berat: acc.berat + Number(r.total_berat_kg || 0),
        nilaiSetoran: acc.nilaiSetoran + Number(r.nilai_setoran || 0),
        tarikTunai: acc.tarikTunai + Number(r.jumlah_tarik_tunai || 0),
        nominalTarik: acc.nominalTarik + Number(r.nominal_tarik_tunai || 0),
        pencairan: acc.pencairan + Number(r.jumlah_pencairan || 0),
        nominalPencairan:
          acc.nominalPencairan + Number(r.nominal_pencairan || 0),
      }),
      {
        setoran: 0,
        berat: 0,
        nilaiSetoran: 0,
        tarikTunai: 0,
        nominalTarik: 0,
        pencairan: 0,
        nominalPencairan: 0,
      }
    );
  }, [harianFiltered]);

  const komposisiList = useMemo(() => {
    const rows = laporan?.komposisi_sampah || [];
    const total = rows.reduce((s, x) => s + Number(x.total_berat_kg || 0), 0);
    return rows.map((item) => {
      const berat = Number(item.total_berat_kg || 0);
      const persen = total > 0 ? Math.round((berat / total) * 100) : 0;
      return {
        id: item.id_kategori,
        kategori: item.nama_kategori,
        berat,
        persen,
      };
    });
  }, [laporan]);

  const voucherTerpakai = laporan?.voucher_terpakai || [];

  const transaksiFiltered = useMemo(() => {
    const rows = laporan?.transaksi || [];
    if (jenisTransaksi === 'Setoran') {
      return rows.filter((t) => t.jenis_transaksi === 'setoran');
    }
    if (jenisTransaksi === 'Pencairan') {
      return rows.filter(
        (t) =>
          t.jenis_transaksi === 'pencairan' ||
          t.jenis_transaksi === 'tarik_tunai'
      );
    }
    return rows;
  }, [laporan, jenisTransaksi]);

  // Ekspor Excel 4 lembar (SpreadsheetML XML, kompatibel Excel & LibreOffice)
  const handleDownloadExcel = () => {
    if (!laporan) return;

    const sheetHarian = buildWorksheetXml(
      'Rekap Harian',
      [
        'Tanggal',
        'Jumlah Setoran',
        'Berat (kg)',
        'Nilai Setoran (Rp)',
        'Tarik Tunai (x)',
        'Nominal Tarik Tunai (Rp)',
        'Pencairan Transfer (x)',
        'Nominal Pencairan (Rp)',
      ],
      [
        ...harianFiltered.map((r) => [
          formatTanggalHari(r.tanggal),
          Number(r.jumlah_setoran || 0),
          Number(r.total_berat_kg || 0),
          Number(r.nilai_setoran || 0),
          Number(r.jumlah_tarik_tunai || 0),
          Number(r.nominal_tarik_tunai || 0),
          Number(r.jumlah_pencairan || 0),
          Number(r.nominal_pencairan || 0),
        ]),
        [
          'TOTAL',
          totalsHarian.setoran,
          Number(totalsHarian.berat.toFixed(2)),
          totalsHarian.nilaiSetoran,
          totalsHarian.tarikTunai,
          totalsHarian.nominalTarik,
          totalsHarian.pencairan,
          totalsHarian.nominalPencairan,
        ],
      ]
    );

    const sheetTransaksi = buildWorksheetXml(
      'Daftar Transaksi',
      [
        'No. Transaksi',
        'Tanggal',
        'Cabang',
        'No. Nasabah',
        'Nama Nasabah',
        'Jenis Transaksi',
        'Berat (kg)',
        'Nominal (Rp)',
        'Biaya Admin (Rp)',
        'Nominal Diterima (Rp)',
        'Catatan',
      ],
      transaksiFiltered.map((t) => [
        t.nomor_transaksi,
        formatTanggalWaktu(t.tanggal),
        t.nama_cabang,
        t.nomor_nasabah,
        t.nama_nasabah,
        JENIS_LABEL[t.jenis_transaksi] || t.jenis_transaksi,
        Number(t.total_berat || 0),
        Number(t.nominal || 0),
        Number(t.biaya_admin || 0),
        Number(t.nominal_diterima || 0),
        t.catatan || '-',
      ])
    );

    const sheetVoucher = buildWorksheetXml(
      'Voucher Terpakai',
      ['Kode Voucher', 'Nama Voucher', 'Jumlah Pemakaian', 'Total Bonus (Rp)'],
      voucherTerpakai.map((v) => [
        v.kode_voucher,
        v.nama_voucher,
        Number(v.jumlah_pakai || 0),
        Number(v.total_bonus || 0),
      ])
    );

    const sheetSaldo = buildWorksheetXml(
      'Saldo Nasabah',
      ['No. Nasabah', 'Nama Nasabah', 'Cabang', 'Status', 'Saldo Akhir (Rp)'],
      (laporan.saldo_nasabah || []).map((n) => [
        n.nomor_nasabah,
        n.nama_lengkap,
        n.nama_cabang || '-',
        n.status,
        Number(n.saldo || 0),
      ])
    );

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Header">
   <Font ss:Bold="1"/>
   <Interior ss:Color="#E6F4EA" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 ${sheetHarian}
 ${sheetTransaksi}
 ${sheetVoucher}
 ${sheetSaldo}
</Workbook>`;

    const blob = new Blob([xml], {
      type: 'application/vnd.ms-excel;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const slugCabang = selectedCabangNama
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    link.href = url;
    link.download = `laporan-ecosetor-${slugCabang}-${periodeKey}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Cetak / Simpan PDF rapi
  const handleDownloadPdf = () => {
    if (!laporan) return;
    const win = window.open('', '_blank', 'width=980,height=720');
    if (!win) {
      alert('Izinkan pop-up browser untuk mencetak laporan PDF.');
      return;
    }

    const harianRowsHtml = harianFiltered
      .map(
        (r) => `
      <tr>
        <td>${escapeHtml(formatTanggalHari(r.tanggal))}</td>
        <td class="num">${Number(r.jumlah_setoran || 0)}</td>
        <td class="num">${escapeHtml(formatBerat(r.total_berat_kg))}</td>
        <td class="num">${escapeHtml(formatRupiah(r.nilai_setoran))}</td>
        <td class="num">${Number(r.jumlah_tarik_tunai || 0)}</td>
        <td class="num">${escapeHtml(formatRupiah(r.nominal_tarik_tunai))}</td>
        <td class="num">${escapeHtml(formatRupiah(r.nominal_pencairan))}</td>
      </tr>`
      )
      .join('');

    const txRowsHtml = transaksiFiltered
      .slice(0, 100)
      .map(
        (t) => `
      <tr>
        <td>${escapeHtml(t.nomor_transaksi)}</td>
        <td>${escapeHtml(formatTanggalWaktu(t.tanggal))}</td>
        <td>${escapeHtml(t.nama_nasabah)} (${escapeHtml(t.nama_cabang)})</td>
        <td>${escapeHtml(JENIS_LABEL[t.jenis_transaksi] || t.jenis_transaksi)}</td>
        <td class="num">${t.jenis_transaksi === 'setoran' ? escapeHtml(formatBerat(t.total_berat)) : '-'}</td>
        <td class="num">${escapeHtml(formatRupiah(t.nominal))}</td>
      </tr>`
      )
      .join('');

    const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <title>Laporan EcoSetor - ${escapeHtml(selectedCabangNama)} - ${escapeHtml(selectedPeriode.shortLabel)}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1e293b; padding: 24px; font-size: 12px; }
    h1 { font-size: 20px; margin: 0 0 4px; color: #123721; }
    h2 { font-size: 14px; margin: 20px 0 8px; color: #123721; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
    .meta { color: #64748b; margin-bottom: 16px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 18px; }
    .kpi { border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; }
    .kpi-label { font-size: 10px; color: #64748b; }
    .kpi-val { font-size: 14px; font-weight: 700; margin-top: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 6px; }
    th, td { border: 1px solid #e2e8f0; padding: 6px 8px; text-align: left; }
    th { background: #f1f5f9; font-size: 11px; }
    .num { text-align: right; white-space: nowrap; }
    tfoot td { font-weight: 700; background: #f8fafc; }
    @media print { body { padding: 0; } }
  </style>
</head>
<body>
  <h1>Laporan Operasional EcoSetor</h1>
  <div class="meta">Cabang: <strong>${escapeHtml(selectedCabangNama)}</strong> &middot; Periode: <strong>${escapeHtml(selectedPeriode.label)}</strong> &middot; Filter: <strong>${escapeHtml(jenisTransaksi)}</strong></div>

  <div class="kpi-grid">
    <div class="kpi"><div class="kpi-label">Sampah Terkumpul</div><div class="kpi-val">${escapeHtml(formatBerat(ringkasan.total_berat_kg))}</div></div>
    <div class="kpi"><div class="kpi-label">Setoran & Bonus</div><div class="kpi-val">${escapeHtml(formatRupiah(ringkasan.nilai_setoran))}</div></div>
    <div class="kpi"><div class="kpi-label">Tarik Tunai</div><div class="kpi-val">${escapeHtml(formatRupiah(ringkasan.nominal_tarik_tunai))}</div></div>
    <div class="kpi"><div class="kpi-label">Transfer Rekening/E-Wallet</div><div class="kpi-val">${escapeHtml(formatRupiah(ringkasan.nominal_pencairan))}</div></div>
    <div class="kpi"><div class="kpi-label">Perubahan Saldo Nasabah</div><div class="kpi-val">${ringkasan.saldo_bertambah >= 0 ? '+' : ''}${escapeHtml(formatRupiah(ringkasan.saldo_bertambah))}</div></div>
  </div>

  <h2>Rekap Per Hari</h2>
  <table>
    <thead>
      <tr>
        <th>Hari</th>
        <th class="num">Setoran</th>
        <th class="num">Berat</th>
        <th class="num">Nilai Setoran</th>
        <th class="num">Tarik Tunai</th>
        <th class="num">Nominal Tarik</th>
        <th class="num">Transfer</th>
      </tr>
    </thead>
    <tbody>${harianRowsHtml || '<tr><td colspan="7">Tidak ada data transaksi pada periode ini.</td></tr>'}</tbody>
    <tfoot>
      <tr>
        <td>Total</td>
        <td class="num">${totalsHarian.setoran}</td>
        <td class="num">${escapeHtml(formatBerat(totalsHarian.berat))}</td>
        <td class="num">${escapeHtml(formatRupiah(totalsHarian.nilaiSetoran))}</td>
        <td class="num">${totalsHarian.tarikTunai}</td>
        <td class="num">${escapeHtml(formatRupiah(totalsHarian.nominalTarik))}</td>
        <td class="num">${escapeHtml(formatRupiah(totalsHarian.nominalPencairan))}</td>
      </tr>
    </tfoot>
  </table>

  <h2>Daftar Transaksi (${transaksiFiltered.length} transaksi${transaksiFiltered.length > 100 ? ', menampilkan 100 terbaru' : ''})</h2>
  <table>
    <thead>
      <tr>
        <th>No. Transaksi</th>
        <th>Tanggal</th>
        <th>Nasabah</th>
        <th>Jenis</th>
        <th class="num">Berat</th>
        <th class="num">Nominal</th>
      </tr>
    </thead>
    <tbody>${txRowsHtml || '<tr><td colspan="6">Tidak ada transaksi.</td></tr>'}</tbody>
  </table>

  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

    win.document.open();
    win.document.write(html);
    win.document.close();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Laporan</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Rekap kegiatan per cabang. Bisa diunduh untuk rapat dan evaluasi.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={loading || !laporan}
            onClick={handleDownloadExcel}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-50 rounded-xl text-xs font-semibold text-slate-700"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
            Unduh Excel
          </button>
          <button
            type="button"
            disabled={loading || !laporan}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] disabled:opacity-50 text-white rounded-xl text-xs font-semibold shadow-xs"
          >
            <FileText className="w-4 h-4" />
            Unduh PDF
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">
            Cabang
          </label>
          <div className="relative">
            <MapPin className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={cabangId}
              onChange={(e) => setCabangId(e.target.value)}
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
        </div>

        <div>
          <label className="block text-[11px] font-medium text-slate-500 mb-1">
            Periode laporan
          </label>
          <div className="relative">
            <Calendar className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={periodeKey}
              onChange={(e) => setPeriodeKey(e.target.value)}
              className="pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700"
            >
              {periodeOptions.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200">
          {['Semua', 'Setoran', 'Pencairan'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setJenisTransaksi(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                jenisTransaksi === tab
                  ? 'bg-emerald-50 text-emerald-800'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {loading && !laporan ? (
        <div className="py-16 text-center text-sm text-slate-500">
          Memuat laporan {selectedCabangNama}...
        </div>
      ) : (
        <>
          {/* 5 Summary KPI Cards */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-100">
            <div className="pt-2 sm:pt-0">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
                  <Scale className="w-3.5 h-3.5" />
                </span>
                Sampah terkumpul
              </div>
              <div className="text-xl font-extrabold text-slate-900">
                {formatBerat(ringkasan.total_berat_kg)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {ringkasan.jumlah_setoran} setoran
              </div>
            </div>

            <div className="pt-3 sm:pt-0 sm:pl-5">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
                  <Coins className="w-3.5 h-3.5" />
                </span>
                Setoran dan bonus
              </div>
              <div className="text-xl font-extrabold text-slate-900">
                {formatRupiah(ringkasan.nilai_setoran)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Bonus voucher {formatRupiah(ringkasan.total_bonus_voucher)}
              </div>
            </div>

            <div className="pt-3 sm:pt-0 sm:pl-5">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
                  <Wallet className="w-3.5 h-3.5" />
                </span>
                Tarik tunai
              </div>
              <div className="text-xl font-extrabold text-slate-900">
                {formatRupiah(ringkasan.nominal_tarik_tunai)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {ringkasan.jumlah_tarik_tunai} kali di cabang
              </div>
            </div>

            <div className="pt-3 sm:pt-0 sm:pl-5">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="p-1.5 rounded-lg bg-amber-50 text-amber-700">
                  <CreditCard className="w-3.5 h-3.5" />
                </span>
                Ke rekening dan e-wallet
              </div>
              <div className="text-xl font-extrabold text-slate-900">
                {formatRupiah(ringkasan.nominal_pencairan)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {ringkasan.jumlah_pencairan} pencairan berhasil
              </div>
            </div>

            <div className="pt-3 sm:pt-0 sm:pl-5">
              <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                <span className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
                  <TrendingUp className="w-3.5 h-3.5" />
                </span>
                Saldo nasabah bertambah
              </div>
              <div
                className={`text-xl font-extrabold ${
                  ringkasan.saldo_bertambah >= 0
                    ? 'text-emerald-700'
                    : 'text-rose-600'
                }`}
              >
                {ringkasan.saldo_bertambah >= 0 ? '+' : ''}
                {formatRupiah(ringkasan.saldo_bertambah)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Setoran dikurangi pencairan
              </div>
            </div>
          </div>

          {/* Main Content Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Per hari pengumpulan + Rincian Transaksi */}
            <div className="lg:col-span-8 space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Per hari pengumpulan
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Rekap harian {selectedCabangNama} — {selectedPeriode.shortLabel}.
                  </p>
                </div>

                {harianFiltered.length === 0 ? (
                  <div className="py-10 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                    Belum ada transaksi berhasil pada periode dan filter ini.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                          <th className="py-3">Hari pengumpulan</th>
                          {jenisTransaksi !== 'Pencairan' && (
                            <>
                              <th className="py-3 text-right">Setoran</th>
                              <th className="py-3 text-right">Berat</th>
                              <th className="py-3 text-right">Nilai setoran</th>
                            </>
                          )}
                          {jenisTransaksi !== 'Setoran' && (
                            <>
                              <th className="py-3 text-right">Tarik tunai</th>
                              <th className="py-3 text-right">Nominal tarik</th>
                              <th className="py-3 text-right">Transfer</th>
                            </>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {harianFiltered.map((row) => (
                          <tr key={row.tanggal} className="hover:bg-slate-50/70">
                            <td className="py-3.5 font-semibold text-slate-800 whitespace-nowrap">
                              {formatTanggalHari(row.tanggal)}
                            </td>
                            {jenisTransaksi !== 'Pencairan' && (
                              <>
                                <td className="py-3.5 text-right text-slate-700">
                                  {Number(row.jumlah_setoran || 0)}
                                </td>
                                <td className="py-3.5 text-right font-semibold text-slate-800 whitespace-nowrap">
                                  {formatBerat(row.total_berat_kg)}
                                </td>
                                <td className="py-3.5 text-right font-semibold text-slate-900 whitespace-nowrap">
                                  {formatRupiah(row.nilai_setoran)}
                                </td>
                              </>
                            )}
                            {jenisTransaksi !== 'Setoran' && (
                              <>
                                <td className="py-3.5 text-right text-slate-700">
                                  {Number(row.jumlah_tarik_tunai || 0)}
                                </td>
                                <td className="py-3.5 text-right text-slate-700 whitespace-nowrap">
                                  {formatRupiah(row.nominal_tarik_tunai)}
                                </td>
                                <td className="py-3.5 text-right text-slate-700 whitespace-nowrap">
                                  {formatRupiah(row.nominal_pencairan)}
                                </td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="bg-slate-50/90 font-bold text-xs text-slate-900">
                          <td className="py-3.5 px-2 rounded-l-lg">Total</td>
                          {jenisTransaksi !== 'Pencairan' && (
                            <>
                              <td className="py-3.5 text-right">
                                {totalsHarian.setoran}
                              </td>
                              <td className="py-3.5 text-right whitespace-nowrap">
                                {formatBerat(totalsHarian.berat)}
                              </td>
                              <td className="py-3.5 text-right whitespace-nowrap">
                                {formatRupiah(totalsHarian.nilaiSetoran)}
                              </td>
                            </>
                          )}
                          {jenisTransaksi !== 'Setoran' && (
                            <>
                              <td className="py-3.5 text-right">
                                {totalsHarian.tarikTunai}
                              </td>
                              <td className="py-3.5 text-right whitespace-nowrap">
                                {formatRupiah(totalsHarian.nominalTarik)}
                              </td>
                              <td className="py-3.5 px-2 text-right rounded-r-lg whitespace-nowrap">
                                {formatRupiah(totalsHarian.nominalPencairan)}
                              </td>
                            </>
                          )}
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}
              </div>

              {/* Daftar Transaksi Terbaru pada Periode */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-bold text-slate-900">
                      Riwayat transaksi periode ini
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Menampilkan {Math.min(transaksiFiltered.length, 20)} dari{' '}
                      {transaksiFiltered.length} transaksi berhasil. Data lengkap tersedia di unduhan Excel.
                    </p>
                  </div>
                </div>

                {transaksiFiltered.length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl">
                    Tidak ada transaksi pada periode ini.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 text-[11px] font-medium text-slate-400">
                          <th className="py-2.5">No. Transaksi</th>
                          <th className="py-2.5">Nasabah</th>
                          <th className="py-2.5">Jenis</th>
                          <th className="py-2.5 text-right">Berat</th>
                          <th className="py-2.5 text-right">Nominal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs">
                        {transaksiFiltered.slice(0, 20).map((t) => (
                          <tr key={t.id_transaksi} className="hover:bg-slate-50/70">
                            <td className="py-3 pr-2 whitespace-nowrap">
                              <div className="font-mono font-semibold text-slate-800">
                                {t.nomor_transaksi}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {formatTanggalWaktu(t.tanggal)}
                              </div>
                            </td>
                            <td className="py-3 pr-2">
                              <div className="font-semibold text-slate-800">
                                {t.nama_nasabah}
                              </div>
                              <div className="text-[11px] text-slate-400">
                                {t.nama_cabang}
                              </div>
                            </td>
                            <td className="py-3 pr-2 whitespace-nowrap">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[11px] font-medium ${
                                  t.jenis_transaksi === 'setoran'
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-amber-50 text-amber-700'
                                }`}
                              >
                                {JENIS_LABEL[t.jenis_transaksi] ||
                                  t.jenis_transaksi}
                              </span>
                            </td>
                            <td className="py-3 text-right text-slate-700 whitespace-nowrap">
                              {t.jenis_transaksi === 'setoran'
                                ? formatBerat(t.total_berat)
                                : '-'}
                            </td>
                            <td className="py-3 text-right font-bold text-slate-900 whitespace-nowrap">
                              {formatRupiah(t.nominal)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Komposisi, Voucher terpakai, Isi file unduhan */}
            <div className="lg:col-span-4 space-y-5">
              {/* Komposisi sampah */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                <h2 className="font-bold text-sm text-slate-900">
                  Komposisi sampah
                </h2>
                <p className="text-xs text-slate-400 mt-0.5 mb-4">
                  Total {formatBerat(ringkasan.total_berat_kg)}
                </p>

                {komposisiList.length === 0 ? (
                  <div className="py-4 text-xs text-slate-400 text-center">
                    Belum ada data setoran pada periode ini.
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    {komposisiList.map((item) => (
                      <div key={item.id}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium text-slate-700">
                            {item.kategori}
                          </span>
                          <div>
                            <span className="font-bold text-slate-900">
                              {formatBerat(item.berat)}
                            </span>
                            <span className="text-slate-400 ml-1.5">
                              {item.persen}%
                            </span>
                          </div>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${Math.min(100, item.persen)}%` }}
                            className="h-full bg-[#267A47] rounded-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Voucher terpakai */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
                <h2 className="font-bold text-sm text-slate-900">
                  Voucher terpakai
                </h2>
                <p className="text-xs text-slate-400 mt-0.5 mb-3">
                  {selectedCabangNama}, {selectedPeriode.shortLabel}
                </p>

                {voucherTerpakai.length === 0 ? (
                  <div className="py-4 text-xs text-slate-400 text-center">
                    Belum ada voucher terpakai pada periode ini.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 text-xs">
                    {voucherTerpakai.map((v) => (
                      <div
                        key={v.id_voucher}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <span className="text-slate-700 font-medium truncate">
                          {v.nama_voucher}
                        </span>
                        <span className="font-bold text-slate-900 whitespace-nowrap">
                          {v.jumlah_pakai} kali, {formatRupiah(v.total_bonus)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <Link
                  to="/admin-pusat/voucher"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  Kelola voucher
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Isi file unduhan */}
              <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-2.5">
                <h2 className="font-bold text-sm text-slate-900">
                  Isi file unduhan
                </h2>
                <ul className="space-y-2 text-xs text-slate-600">
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Ringkasan dan rekap per hari seperti di halaman ini</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Daftar semua transaksi dengan nomor nota</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Rekap voucher terpakai dan pencairan</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>Saldo akhir setiap nasabah</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}