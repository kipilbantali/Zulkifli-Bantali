import React, { useState } from 'react';
import {
  Store,
  Plus,
  Edit2,
  Trash2,
  X,
  MapPin,
  CheckCircle2,
  AlertCircle,
  Search,
  Save,
  RotateCcw,
  Building2,
} from 'lucide-react';
import { Market, UserProfile } from '../types';

interface MarketManagementModalProps {
  markets: Market[];
  currentUser: UserProfile;
  onRefreshMarkets: () => void;
  onClose: () => void;
}

export const MarketManagementModal: React.FC<MarketManagementModalProps> = ({
  markets,
  currentUser,
  onRefreshMarkets,
  onClose,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [editingMarketId, setEditingMarketId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states for Add / Edit
  const [name, setName] = useState('');
  const [district, setDistrict] = useState('Kabupaten Boalemo');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState('-7.6298');
  const [longitude, setLongitude] = useState('111.5239');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setDistrict('Kabupaten Boalemo');
    setAddress('');
    setLatitude('-7.6298');
    setLongitude('111.5239');
    setEditingMarketId(null);
    setShowAddForm(false);
    setErrorMsg(null);
  };

  const handleStartEdit = (mkt: Market) => {
    setEditingMarketId(mkt.id);
    setName(mkt.name);
    setDistrict(mkt.district);
    setAddress(mkt.address || '');
    setLatitude(mkt.latitude?.toString() || '-7.6298');
    setLongitude(mkt.longitude?.toString() || '111.5239');
    setShowAddForm(true);
    setErrorMsg(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !district.trim()) {
      setErrorMsg('Nama pasar dan kecamatan wajib diisi');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const isEdit = Boolean(editingMarketId);
      const url = isEdit ? `/api/markets/${editingMarketId}` : '/api/markets';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(currentUser ? { 'x-user-id': currentUser.id, 'x-user-email': currentUser.email } : {}),
        },
        body: JSON.stringify({
          name: name.trim(),
          district: district.trim(),
          address: address.trim(),
          latitude: parseFloat(latitude) || -7.6298,
          longitude: parseFloat(longitude) || 111.5239,
          userId: currentUser?.id,
        }),
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Gagal menyimpan lokasi pasar');
      }

      setSuccessMsg(
        isEdit
          ? `Berhasil memperbarui pasar "${name}"`
          : `Berhasil menambahkan lokasi pasar baru "${name}"`
      );

      resetForm();
      onRefreshMarkets();

      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan sistem');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (mkt: Market) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus lokasi target pasar "${mkt.name}"?`)) {
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch(`/api/markets/${mkt.id}`, {
        method: 'DELETE',
        headers: currentUser ? { 'x-user-id': currentUser.id, 'x-user-email': currentUser.email } : {},
      });
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Gagal menghapus pasar');
      }

      setSuccessMsg(`Lokasi pasar "${mkt.name}" telah berhasil dihapus`);
      onRefreshMarkets();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat menghapus pasar');
    } finally {
      setLoading(false);
    }
  };

  const filteredMarkets = markets.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.address && m.address.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl my-6 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-xl">
              <Store className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold">Kelola Lokasi Target Pasar</h2>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-900/80 text-emerald-300 border border-emerald-700/60 rounded-full">
                  Fitur Admin
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Tambah, edit, atau hapus lokasi titik survei harga pasar di wilayah kabupaten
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

        {/* Message alerts */}
        {successMsg && (
          <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-800 p-3 text-xs font-semibold flex items-center space-x-2 shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="bg-rose-50 border-b border-rose-200 text-rose-800 p-3 text-xs font-semibold flex items-center space-x-2 shrink-0">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Action Toolbar */}
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama pasar, kecamatan, atau alamat..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {!showAddForm ? (
            <button
              onClick={() => {
                resetForm();
                setShowAddForm(true);
              }}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors w-full sm:w-auto justify-center"
            >
              <Plus className="w-4 h-4" />
              <span>+ Tambah Pasar Baru</span>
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

        {/* Content Body: Form or Market List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Add / Edit Form */}
          {showAddForm && (
            <form onSubmit={handleSubmit} className="bg-emerald-50/60 p-5 rounded-2xl border border-emerald-200/80 space-y-4">
              <div className="flex items-center justify-between border-b border-emerald-200/80 pb-3">
                <h3 className="text-sm font-bold text-emerald-950 flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-emerald-600" />
                  <span>{editingMarketId ? 'Edit Lokasi Pasar Target' : 'Tambah Lokasi Pasar Target Baru'}</span>
                </h3>
                <span className="text-[11px] font-medium text-emerald-700">
                  Akan tercatat di Supabase Audit Logs
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Nama Pasar <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Pasar Induk Caruban"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Wilayah Kecamatan <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-semibold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                    required
                  >
                    <option value="Kabupaten Boalemo">Kabupaten Boalemo</option>
                    <option value="Kecamatan Paguyaman">Kecamatan Paguyaman</option>
                    <option value="Kecamatan Paguyaman Pantai">Kecamatan Paguyaman Pantai</option>
                    <option value="Kecamatan Wonosari">Kecamatan Wonosari</option>
                    <option value="Kecamatan Dulupi">Kecamatan Dulupi</option>
                    <option value="Kecamatan Tilamuta">Kecamatan Tilamuta</option>
                    <option value="Kecamatan Botumoito">Kecamatan Botumoito</option>
                    <option value="Kecamatan Mananggu">Kecamatan Mananggu</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Alamat Lengkap
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Contoh: Jl. Panglima Sudirman No. 12, Caruban"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Koordinat Latitude (Gps)
                  </label>
                  <input
                    type="text"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                    placeholder="-7.6298"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Koordinat Longitude (Gps)
                  </label>
                  <input
                    type="text"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                    placeholder="111.5239"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-mono focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                  />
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
                  className="inline-flex items-center space-x-1.5 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-md disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingMarketId ? 'Simpan Perubahan' : 'Tambah Lokasi Pasar'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Market Cards / Table */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Daftar Lokasi Pasar Terdaftar ({filteredMarkets.length})
            </h3>

            {filteredMarkets.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 rounded-xl border border-slate-200">
                <Store className="w-10 h-10 text-slate-400 mx-auto mb-2" />
                <p className="text-xs font-bold text-slate-600">Tidak ada pasar ditemukan</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredMarkets.map((mkt) => (
                  <div
                    key={mkt.id}
                    className="p-4 bg-white rounded-xl border border-slate-200 hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-extrabold text-sm text-slate-900">{mkt.name}</h4>
                          <span className="inline-block mt-0.5 px-2 py-0.5 text-[10px] font-bold text-emerald-800 bg-emerald-100 rounded-full border border-emerald-200">
                            {mkt.district}
                          </span>
                        </div>

                        <div className="flex items-center space-x-1">
                          <button
                            onClick={() => handleStartEdit(mkt)}
                            title="Edit lokasi pasar"
                            className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(mkt)}
                            title="Hapus lokasi pasar"
                            className="p-1.5 text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {mkt.address && (
                        <p className="text-xs text-slate-600 flex items-start space-x-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>{mkt.address}</span>
                        </p>
                      )}

                      <div className="text-[11px] font-mono text-slate-400 flex items-center space-x-2 pt-1 border-t border-slate-100">
                        <span>GPS: {mkt.latitude}, {mkt.longitude}</span>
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
          <span>Otorisasi oleh Admin ({currentUser.name})</span>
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
