import React, { useState } from 'react';
import { Commodity, Market, UserProfile } from '../types';
import {
  PlusCircle,
  Camera,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  Store,
  ShoppingBag,
  DollarSign,
  Upload,
  ShieldAlert,
  LogIn,
  KeyRound,
} from 'lucide-react';

interface SurveyorPortalProps {
  markets: Market[];
  commodities: Commodity[];
  currentUser: UserProfile | null;
  initialCommodityId?: string;
  initialMarketId?: string;
  onSubmitSurvey: (surveyData: {
    marketId: string;
    commodityId: string;
    price: number;
    surveyorName: string;
    surveyorEmail?: string;
    photoUrl?: string;
    stockStatus: 'Melimpah' | 'Cukup' | 'Terbatas' | 'Langka';
    notes?: string;
  }) => Promise<void>;
  onOpenAuthModal: () => void;
  onClose?: () => void;
}

export const SurveyorPortal: React.FC<SurveyorPortalProps> = ({
  markets,
  commodities,
  currentUser,
  initialCommodityId,
  initialMarketId,
  onSubmitSurvey,
  onOpenAuthModal,
  onClose,
}) => {
  const [selectedMarketId, setSelectedMarketId] = useState<string>(initialMarketId || markets[0]?.id || '');
  const [selectedCommodityId, setSelectedCommodityId] = useState<string>(initialCommodityId || commodities[0]?.id || '');
  const [priceInput, setPriceInput] = useState<string>('');
  const [stockStatus, setStockStatus] = useState<'Melimpah' | 'Cukup' | 'Terbatas' | 'Langka'>('Cukup');
  const [notes, setNotes] = useState<string>('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  const [thresholdWarning, setThresholdWarning] = useState<string | null>(null);

  const currentCommodity = commodities.find((c) => c.id === selectedCommodityId);
  const currentMarket = markets.find((m) => m.id === selectedMarketId);

  // If user is not logged in or not authorized
  const isAuthorized = currentUser && currentUser.isAuthorized;

  // Handle price input change with instant threshold checking
  const handlePriceChange = (value: string) => {
    // Only allow numbers
    const cleanNum = value.replace(/\D/g, '');
    setPriceInput(cleanNum);

    const numValue = Number(cleanNum);
    if (currentCommodity && numValue > 0) {
      if (numValue > currentCommodity.maxPriceThreshold) {
        setThresholdWarning(
          `⚠️ PERINGATAN: Rp ${numValue.toLocaleString('id-ID')} MELEBIHI Batas HET Maksimum (Rp ${currentCommodity.maxPriceThreshold.toLocaleString('id-ID')})!`
        );
      } else if (numValue < currentCommodity.minPriceThreshold) {
        setThresholdWarning(
          `⚠️ PERINGATAN: Rp ${numValue.toLocaleString('id-ID')} DI BAWAH Batas Minimum HAP (Rp ${currentCommodity.minPriceThreshold.toLocaleString('id-ID')})!`
        );
      } else {
        setThresholdWarning(null);
      }
    } else {
      setThresholdWarning(null);
    }
  };

  // Mock photo selection
  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser || !isAuthorized) {
      onOpenAuthModal();
      return;
    }

    if (!selectedMarketId || !selectedCommodityId || !priceInput) {
      alert('Mohon lengkapi data pasar, komoditas, dan nominal harga survei.');
      return;
    }

    setIsSubmitting(true);
    setSuccessBanner(null);

    try {
      await onSubmitSurvey({
        marketId: selectedMarketId,
        commodityId: selectedCommodityId,
        price: Number(priceInput),
        surveyorName: `${currentUser.name} (${currentUser.role})`,
        surveyorEmail: currentUser.email,
        photoUrl: photoPreview || undefined,
        stockStatus,
        notes,
      });

      setSuccessBanner(
        `Berhasil! Hasil survei ${currentCommodity?.name} di ${currentMarket?.name} telah disiarkan ke Dasbor Real-time.`
      );
      setPriceInput('');
      setPhotoPreview(null);
      setNotes('');

      setTimeout(() => {
        setSuccessBanner(null);
        if (onClose) onClose();
      }, 2500);
    } catch (err: any) {
      alert('Gagal menyimpan hasil survei: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-lg p-5 sm:p-7 max-w-2xl mx-auto mb-8">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-200">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-emerald-600 text-white rounded-xl shadow-md">
            <PlusCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Form Input Hasil Survei Pasar</h3>
            <p className="text-xs text-slate-500">
              Penginputan data survei harian oleh Petugas Terautorisasi Dinas / Pengawas
            </p>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1 font-bold text-lg">
            ✕
          </button>
        )}
      </div>

      {/* Unauthorized Public Warning Box */}
      {!isAuthorized ? (
        <div className="p-6 bg-amber-50/90 border border-amber-300 rounded-2xl text-center space-y-4">
          <div className="p-3 bg-amber-100 text-amber-800 rounded-full w-12 h-12 mx-auto flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>

          <div>
            <h4 className="text-sm font-bold text-amber-950">
              Akses Dibatasi: Memerlukan Otorisasi Admin 1 / Admin 2
            </h4>
            <p className="text-xs text-amber-800 mt-1 max-w-md mx-auto leading-relaxed">
              Anda saat ini berada dalam <strong className="font-semibold">Mode Publik (Tanpa Login)</strong>. Penginputan hasil survei hanya dapat dilakukan oleh pengguna/petugas yang telah didaftarkan dan disetujui izinnya oleh <strong className="font-semibold">Admin 1</strong> atau <strong className="font-semibold">Admin 2</strong>.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={onOpenAuthModal}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-xl shadow-md transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk Akun Petugas / Admin</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Success Notification Banner */}
          {successBanner && (
            <div className="mb-5 p-4 bg-emerald-50 border border-emerald-300 rounded-xl text-emerald-800 text-xs font-semibold flex items-center space-x-2 animate-bounce">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{successBanner}</span>
            </div>
          )}

          {/* Surveyor Identity Profile Card */}
          <div className="mb-5 p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center space-x-2.5 text-xs text-slate-700">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <div>
                <span className="text-slate-400">Petugas Terautentikasi:</span>{' '}
                <strong className="text-slate-900">{currentUser.name}</strong> ({currentUser.email})
              </div>
            </div>
            <span className="px-2 py-0.5 text-[10px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 rounded-full">
              Izin Aktif ({currentUser.role})
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {/* Select Market & District */}
            <div>
              <label className="block font-bold text-slate-800 mb-1 flex items-center space-x-1">
                <Store className="w-3.5 h-3.5 text-slate-500" />
                <span>Lokasi Pasar Target:</span>
              </label>
              <select
                value={selectedMarketId}
                onChange={(e) => setSelectedMarketId(e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                {markets.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} — ({m.district})
                  </option>
                ))}
              </select>
            </div>

            {/* Select Commodity */}
            <div>
              <label className="block font-bold text-slate-800 mb-1 flex items-center space-x-1">
                <ShoppingBag className="w-3.5 h-3.5 text-slate-500" />
                <span>Jenis Komoditas Pangan:</span>
              </label>
              <select
                value={selectedCommodityId}
                onChange={(e) => setSelectedCommodityId(e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              >
                {commodities.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.category}) — [{c.unit}]
                  </option>
                ))}
              </select>

              {currentCommodity && (
                <p className="text-[11px] text-slate-500 mt-1">
                  Batas Acuan HET: Rp {currentCommodity.minPriceThreshold.toLocaleString('id-ID')} s.d. Rp{' '}
                  {currentCommodity.maxPriceThreshold.toLocaleString('id-ID')} /{currentCommodity.unit}
                </p>
              )}
            </div>

            {/* Price Input field */}
            <div>
              <label className="block font-bold text-slate-800 mb-1 flex items-center space-x-1">
                <DollarSign className="w-3.5 h-3.5 text-slate-500" />
                <span>Hasil Survei Harga per {currentCommodity?.unit || 'Satuan'} (Rp):</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 font-bold text-slate-500">Rp</span>
                <input
                  type="text"
                  value={priceInput ? Number(priceInput).toLocaleString('id-ID') : ''}
                  onChange={(e) => handlePriceChange(e.target.value)}
                  placeholder="Contoh: 15.000"
                  required
                  className="w-full pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl font-extrabold text-slate-900 text-sm focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                />
              </div>

              {/* Threshold Warning Banner */}
              {thresholdWarning && (
                <div className="mt-2 p-2.5 bg-amber-50 border border-amber-300 text-amber-800 rounded-lg text-[11px] font-semibold flex items-center space-x-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{thresholdWarning}</span>
                </div>
              )}
            </div>

            {/* Stock Condition */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">Kondisi Ketersediaan Stok Pasar:</label>
              <div className="grid grid-cols-4 gap-2">
                {(['Melimpah', 'Cukup', 'Terbatas', 'Langka'] as const).map((st) => (
                  <button
                    type="button"
                    key={st}
                    onClick={() => setStockStatus(st)}
                    className={`py-2 px-1 text-center font-bold rounded-lg border transition-all ${
                      stockStatus === st
                        ? st === 'Melimpah' || st === 'Cukup'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-rose-600 text-white border-rose-600'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {/* Upload Photo Evidence */}
            <div>
              <label className="block font-bold text-slate-800 mb-1 flex items-center space-x-1">
                <Camera className="w-3.5 h-3.5 text-slate-500" />
                <span>Upload Foto Sampel Sampel/Lapak (Opsional):</span>
              </label>
              <div className="flex items-center space-x-3">
                <label className="cursor-pointer px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 rounded-xl font-semibold flex items-center space-x-1.5 transition-colors">
                  <Upload className="w-4 h-4 text-slate-600" />
                  <span>Pilih / Ambil Foto</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>

                {photoPreview && (
                  <div className="relative">
                    <img
                      src={photoPreview}
                      alt="Preview"
                      className="w-12 h-12 object-cover rounded-lg border border-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() => setPhotoPreview(null)}
                      className="absolute -top-1.5 -right-1.5 bg-rose-600 text-white w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-bold"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Catatan Lapangan */}
            <div>
              <label className="block font-bold text-slate-800 mb-1">Catatan Tambahan Petugas:</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Kondisi cuaca, kendala pasokan distributor, atau keluhan pedagang..."
                rows={2}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-xl font-medium text-slate-900 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              ></textarea>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-900/20 transition-all flex items-center justify-center space-x-2 text-sm disabled:opacity-50"
            >
              {isSubmitting ? (
                <span>Mengirim Data Survei...</span>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Kirim & Siarkan Hasil Survei Real-Time</span>
                </>
              )}
            </button>
          </form>
        </>
      )}
    </div>
  );
};

