import React, { useState } from 'react';
import {
  Tag,
  Plus,
  Edit2,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
  Search,
  Save,
  RotateCcw,
  Package,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { Commodity, UserProfile } from '../types';

interface CommodityManagementModalProps {
  commodities: Commodity[];
  currentUser: UserProfile | null;
  onRefreshCommodities: () => void;
  onClose: () => void;
  onOpenAuthModal?: () => void;
}

export const CommodityManagementModal: React.FC<CommodityManagementModalProps> = ({
  commodities,
  currentUser,
  onRefreshCommodities,
  onClose,
  onOpenAuthModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingCmdId, setEditingCmdId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Commodity['category']>('Sembako');
  const [unit, setUnit] = useState('kg');
  const [minPriceThreshold, setMinPriceThreshold] = useState('10000');
  const [maxPriceThreshold, setMaxPriceThreshold] = useState('18000');
  const [basePrice, setBasePrice] = useState('14000');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setCategory('Sembako');
    setUnit('kg');
    setMinPriceThreshold('10000');
    setMaxPriceThreshold('18000');
    setBasePrice('14000');
    setEditingCmdId(null);
    setShowAddForm(false);
    setErrorMsg(null);
  };

  const handleStartEdit = (cmd: Commodity) => {
    if (!currentUser) {
      setErrorMsg('Akses Ditolak: Anda harus login sebagai Admin atau User/Petugas untuk mengubah komoditas.');
      return;
    }
    setEditingCmdId(cmd.id);
    setName(cmd.name);
    setCategory(cmd.category);
    setUnit(cmd.unit);
    setMinPriceThreshold(cmd.minPriceThreshold.toString());
    setMaxPriceThreshold(cmd.maxPriceThreshold.toString());
    setBasePrice(cmd.basePrice.toString());
    setShowAddForm(true);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setErrorMsg('Akses Ditolak: Anda harus login sebagai Admin atau User/Petugas untuk menginput komoditas baru.');
      return;
    }
    if (!name.trim() || !unit.trim()) {
      setErrorMsg('Nama komoditas dan satuan ukur wajib diisi');
      return;
    }

    const minNum = parseFloat(minPriceThreshold) || 1000;
    const maxNum = parseFloat(maxPriceThreshold) || 100000;
    const baseNum = parseFloat(basePrice) || (minNum + maxNum) / 2;

    if (minNum >= maxNum) {
      setErrorMsg('Batas HAP Minimum harus lebih kecil dari Batas HET Maksimum');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const isEdit = Boolean(editingCmdId);
      const url = isEdit ? `/api/commodities/${editingCmdId}` : '/api/commodities';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(currentUser ? { 'x-user-id': currentUser.id, 'x-user-email': currentUser.email } : {}),
        },
        body: JSON.stringify({
          name: name.trim(),
          category,
          unit: unit.trim(),
          minPriceThreshold: minNum,
          maxPriceThreshold: maxNum,
          basePrice: baseNum,
          userId: currentUser?.id,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Gagal menyimpan komoditas pangan');
      }

      setSuccessMsg(
        isEdit
          ? `Berhasil memperbarui data komoditas "${name}"`
          : `Berhasil menginput jenis komoditas pangan baru "${name}"`
      );

      resetForm();
      onRefreshCommodities();

      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan sistem');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (cmd: Commodity) => {
    if (!currentUser) {
      setErrorMsg('Akses Ditolak: Anda harus login sebagai Admin atau User/Petugas untuk menghapus komoditas.');
      return;
    }
    if (!window.confirm(`Apakah Anda yakin ingin menghapus komoditas pangan "${cmd.name}"?`)) {
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/commodities/${cmd.id}`, {
        method: 'DELETE',
        headers: currentUser ? { 'x-user-id': currentUser.id, 'x-user-email': currentUser.email } : {},
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Gagal menghapus komoditas');
      }

      setSuccessMsg(`Komoditas pangan "${cmd.name}" telah berhasil dihapus`);
      onRefreshCommodities();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat menghapus komoditas');
    } finally {
      setLoading(false);
    }
  };

  const filteredCommodities = commodities.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.unit.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl my-6 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-teal-500/20 text-teal-400 border border-teal-500/40 rounded-xl">
              <Tag className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold">Input & Kelola Jenis Komoditas Pangan</h2>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-teal-900/80 text-teal-300 border border-teal-700/60 rounded-full">
                  Portal Petugas / Pengguna
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Input jenis pangan baru, atur ambang batas HAP/HET, dan perbarui data komoditas pasar
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Alerts */}
        {successMsg && (
          <div className="bg-teal-50 border-b border-teal-200 text-teal-800 p-3 text-xs font-semibold flex items-center space-x-2 shrink-0">
            <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="bg-rose-50 border-b border-rose-200 text-rose-800 p-3 text-xs font-semibold flex items-center space-x-2 shrink-0">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Public Lock Notice Banner */}
        {!currentUser && (
          <div className="bg-amber-50 border-b border-amber-200 p-4 text-xs flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center space-x-3 text-amber-950 font-semibold">
              <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <span className="font-bold block text-amber-900">Akses Terkunci (Mode Publik / Tanpa Login)</span>
                <span className="text-amber-800 text-[11px] font-normal">
                  Penginputan &amp; pengelolaan jenis komoditas dikunci khusus untuk role <strong>Admin</strong> dan <strong>User (Petugas Lapangan)</strong>.
                </span>
              </div>
            </div>
            {onOpenAuthModal && (
              <button
                onClick={() => {
                  onClose();
                  onOpenAuthModal();
                }}
                className="px-3.5 py-2 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-bold rounded-xl text-xs shrink-0 shadow-sm transition-all"
              >
                Masuk Akun / Login
              </button>
            )}
          </div>
        )}

        {/* Toolbar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama komoditas, kategori, atau satuan..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>

          {!showAddForm ? (
            <button
              onClick={() => {
                if (!currentUser) {
                  if (onOpenAuthModal) {
                    onClose();
                    onOpenAuthModal();
                  } else {
                    setErrorMsg('Akses ditolak: Silakan login sebagai Admin atau User/Petugas terlebih dahulu.');
                  }
                  return;
                }
                resetForm();
                setShowAddForm(true);
              }}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors w-full sm:w-auto justify-center"
            >
              <Plus className="w-4 h-4" />
              <span>+ Input Komoditas Pangan</span>
            </button>
          ) : (
            <button
              onClick={resetForm}
              className="inline-flex items-center space-x-1 px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold rounded-lg transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Batal Form</span>
            </button>
          )}
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Add / Edit Form */}
          {showAddForm && (
            <form onSubmit={handleSubmit} className="bg-teal-50/60 p-5 rounded-2xl border border-teal-200/80 space-y-4">
              <div className="flex items-center justify-between border-b border-teal-200/80 pb-3">
                <h3 className="text-sm font-bold text-teal-950 flex items-center space-x-2">
                  <Package className="w-4 h-4 text-teal-600" />
                  <span>
                    {editingCmdId ? 'Edit Komoditas Pangan' : 'Input Jenis Komoditas Pangan Baru'}
                  </span>
                </h3>
                <span className="text-[11px] font-medium text-teal-700">
                  Pengguna: {currentUser ? currentUser.name : 'Petugas Lapangan'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Komoditas Pangan <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Bawang Merah Bima, Cabai Merah Keriting, Minyakita"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Kategori Pangan <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Commodity['category'])}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  >
                    <option value="Sembako">Sembako (Beras & Bahan Pokok)</option>
                    <option value="Bumbu & Dapur">Bumbu & Dapur (Cabai, Bawang)</option>
                    <option value="Daging & Unggas">Daging & Unggas (Sapi, Ayam, Telur)</option>
                    <option value="Minyak & Gula">Minyak & Gula</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Satuan Ukur <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="kg / liter / ekor / ikat"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Harga Acuan Dasar Ref (Rp)
                  </label>
                  <input
                    type="number"
                    value={basePrice}
                    onChange={(e) => setBasePrice(e.target.value)}
                    placeholder="14000"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Batas HAP Minimum (Rp)
                  </label>
                  <input
                    type="number"
                    value={minPriceThreshold}
                    onChange={(e) => setMinPriceThreshold(e.target.value)}
                    placeholder="10000"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Batas HET Maksimum / Ambang Anomali (Rp)
                  </label>
                  <input
                    type="number"
                    value={maxPriceThreshold}
                    onChange={(e) => setMaxPriceThreshold(e.target.value)}
                    placeholder="18000"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">
                    Jika input survei melebihi angka ini, sistem otomatis memicu Peringatan Anomali Tinggi.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="inline-flex items-center space-x-1.5 px-5 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-lg shadow-md disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingCmdId ? 'Simpan Perubahan' : 'Input Komoditas Pangan'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Commodities Grid */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Daftar Komoditas Pangan Terdaftar ({filteredCommodities.length})
            </h3>

            {filteredCommodities.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200">
                <Tag className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-600">
                  Tidak ada komoditas pangan ditemukan
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredCommodities.map((cmd) => (
                  <div
                    key={cmd.id}
                    className="p-4 bg-white rounded-xl border border-slate-200 hover:border-teal-300 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-extrabold text-sm text-slate-900">{cmd.name}</h4>
                          <span className="inline-block mt-0.5 px-2 py-0.5 text-[10px] font-bold text-teal-800 bg-teal-50 border border-teal-200 rounded-full">
                            {cmd.category}
                          </span>
                        </div>

                        <div className="flex items-center space-x-1 shrink-0">
                          <button
                            onClick={() => handleStartEdit(cmd)}
                            title="Edit komoditas"
                            className="p-1.5 text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(cmd)}
                            title="Hapus komoditas"
                            className="p-1.5 text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="text-xs space-y-1 bg-slate-50 p-2.5 rounded-lg border border-slate-100 font-mono">
                        <div className="flex justify-between text-slate-600">
                          <span>Satuan:</span>
                          <span className="font-bold text-slate-800">/{cmd.unit}</span>
                        </div>
                        <div className="flex justify-between text-slate-600">
                          <span>HAP Min:</span>
                          <span>Rp {cmd.minPriceThreshold.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="flex justify-between text-rose-700 font-semibold">
                          <span>HET Max:</span>
                          <span>Rp {cmd.maxPriceThreshold.toLocaleString('id-ID')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 text-xs text-slate-500 flex justify-between items-center shrink-0">
          <span className="flex items-center space-x-1">
            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
            <span>Setiap penambahan komoditas otomatis tercatat di Log Audit Supabase</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg text-xs"
          >
            Tutup Panel
          </button>
        </div>
      </div>
    </div>
  );
};
