import React, { useState } from 'react';
import {
  Plus,
  Info,
  Search,
  Pencil,
  Calendar,
  CheckCircle2,
  XCircle,
  Trash2,
  ImagePlus,
  Check,
  Package,
} from 'lucide-react';
import { KATEGORI_SAMPAH, JENIS_SAMPAH_MOCK, formatRupiah } from '../../mocks/adminPusatMock';

export default function HargaDanKlasifikasi() {
  const [selectedKategori, setSelectedKategori] = useState('Plastik');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState(JENIS_SAMPAH_MOCK);
  const [editingId, setEditingId] = useState('pet-bening');

  const activeItem = items.find((i) => i.id === editingId) || items[0];

  const [formNama, setFormNama] = useState(activeItem.nama);
  const [formKategori, setFormKategori] = useState(activeItem.kategori);
  const [formHarga, setFormHarga] = useState(activeItem.harga);
  const [formBerlaku, setFormBerlaku] = useState(activeItem.berlakuMulai);
  const [formSyarat, setFormSyarat] = useState(activeItem.syaratDiterima);
  const [formTolak, setFormTolak] = useState(activeItem.tidakDiterima);

  const handleSelectEdit = (item) => {
    setEditingId(item.id);
    setFormNama(item.nama);
    setFormKategori(item.kategori);
    setFormHarga(item.harga);
    setFormBerlaku(item.berlakuMulai);
    setFormSyarat([...item.syaratDiterima]);
    setFormTolak([...item.tidakDiterima]);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setItems((prev) =>
      prev.map((it) =>
        it.id === editingId
          ? {
              ...it,
              nama: formNama,
              kategori: formKategori,
              harga: Number(formHarga),
              berlakuMulai: formBerlaku,
              syaratDiterima: formSyarat,
              tidakDiterima: formTolak,
            }
          : it
      )
    );
  };

  const filteredItems = items.filter(
    (it) =>
      it.kategori === selectedKategori &&
      it.nama.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Harga dan klasifikasi sampah</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            9 jenis aktif dalam 4 kategori, berlaku di semua cabang. Dipakai otomatis saat pengurus mencatat setoran.
          </p>
        </div>

        <button className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#237A46] hover:bg-[#1B6137] text-white rounded-xl text-sm font-semibold transition-colors shadow-xs">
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

      {/* 4 Kategori Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {KATEGORI_SAMPAH.map((kat) => {
          const isSelected = selectedKategori === kat.id;
          return (
            <button
              key={kat.id}
              onClick={() => setSelectedKategori(kat.id)}
              className={`text-left bg-white rounded-2xl p-4 border transition-all ${
                isSelected
                  ? 'border-[#237A46] ring-2 ring-emerald-600/15'
                  : 'border-slate-200/80 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${kat.warnaBadge}`}>
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-sm text-slate-900">{kat.id}</div>
                  <div className="text-[11px] text-slate-400">{kat.jumlahAktif} jenis aktif</div>
                </div>
              </div>
              <div className="text-xs text-slate-500">
                <span className="font-bold text-slate-800">{kat.rangeHarga}</span> per kg
              </div>
            </button>
          );
        })}
      </div>

      {/* Split Layout: Left Table + Right Edit Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left List */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="inline-flex bg-slate-100/80 p-1 rounded-xl self-start">
              {[
                { id: 'Plastik', label: 'Plastik (3)' },
                { id: 'Kertas', label: 'Kertas (4)' },
                { id: 'Logam', label: 'Logam (2)' },
                { id: 'Kaca', label: 'Kaca (1)' },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => setSelectedKategori(t.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    selectedKategori === t.id
                      ? 'bg-emerald-50 text-emerald-800 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.label}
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
                  const isEditing = item.id === editingId;
                  return (
                    <tr
                      key={item.id}
                      className={isEditing ? 'bg-emerald-50/40' : 'hover:bg-slate-50/70'}
                    >
                      <td className="py-3.5 pr-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                            <Package className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900">{item.nama}</div>
                            <div className="text-[11px] text-slate-400">{item.kategori}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 font-bold text-slate-900">
                        {formatRupiah(item.harga)}
                      </td>
                      <td className="py-3.5">
                        <div className="flex flex-wrap gap-1">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5">
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={() => handleSelectEdit(item)}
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

          <div className="flex items-center gap-1.5 text-[11px] text-slate-400 pt-2">
            <Info className="w-3.5 h-3.5" />
            <span>Harga berlaku sejak 1 Sep 2026. Kertas punya 1 jenis nonaktif: Duplex (karton tipis).</span>
          </div>
        </div>

        {/* Right Edit Drawer Card */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4"
        >
          <div>
            <h2 className="font-bold text-base text-slate-900">Ubah {formNama}</h2>
            <p className="text-xs text-slate-400">Tampil di halaman Jenis sampah nasabah.</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Nama jenis</label>
            <input
              type="text"
              value={formNama}
              onChange={(e) => setFormNama(e.target.value)}
              className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Kategori</label>
              <select
                value={formKategori}
                onChange={(e) => setFormKategori(e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium bg-white"
              >
                <option>Plastik</option>
                <option>Kertas</option>
                <option>Logam</option>
                <option>Kaca</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Harga per kg</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">Rp</span>
                <input
                  type="number"
                  value={formHarga}
                  onChange={(e) => setFormHarga(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 border border-emerald-400 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Berlaku mulai</label>
            <div className="relative">
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={formBerlaku}
                onChange={(e) => setFormBerlaku(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs"
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Harga lama tetap dipakai sampai tanggal ini.</p>
          </div>

          {/* Syarat diterima */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-600">Syarat diterima</label>
            {formSyarat.map((s, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-2 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700"
              >
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{s}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFormSyarat(formSyarat.filter((_, i) => i !== idx))}
                  className="text-rose-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setFormSyarat([...formSyarat, 'Syarat tambahan baru'])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Tambah syarat <Plus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Tidak diterima */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-600">Tidak diterima</label>
            {formTolak.map((t, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-2 p-2.5 rounded-xl border border-slate-200 text-xs text-slate-700"
              >
                <div className="flex items-start gap-2">
                  <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{t}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFormTolak(formTolak.filter((_, i) => i !== idx))}
                  className="text-rose-400 hover:text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Contoh foto */}
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1.5">Contoh foto</label>
            <div className="grid grid-cols-3 gap-2">
              <div className="aspect-square rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
                <Package className="w-5 h-5" />
              </div>
              <div className="aspect-square rounded-xl bg-emerald-50 flex items-center justify-center text-emerald-700">
                <Package className="w-5 h-5" />
              </div>
              <button
                type="button"
                className="aspect-square rounded-xl border border-dashed border-slate-300 flex items-center justify-center text-slate-400 hover:border-emerald-500 hover:text-emerald-600"
              >
                <ImagePlus className="w-5 h-5" />
              </button>
            </div>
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