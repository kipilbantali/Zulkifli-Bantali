import React, { useState } from 'react';
import { PriceSurvey, UserProfile, Market, Commodity } from '../types';
import {
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Calendar,
  User,
  Store,
  ShoppingBag,
  DollarSign,
  MessageSquare,
  Filter,
  CheckCircle2,
  XCircle as CloseIcon,
  AlertTriangle,
} from 'lucide-react';

interface ApprovalQueueProps {
  surveys: PriceSurvey[];
  markets: Market[];
  commodities: Commodity[];
  currentUser: UserProfile | null;
  onRefreshData: () => Promise<void>;
}

export const ApprovalQueue: React.FC<ApprovalQueueProps> = ({
  surveys,
  markets,
  commodities,
  currentUser,
  onRefreshData,
}) => {
  const [filterStatus, setFilterStatus] = useState<'PENDING' | 'APPROVED' | 'REJECTED' | 'ALL'>('PENDING');
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  
  // Error/Success status notification states
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);
  
  // Rejection modal/state
  const [rejectingSurveyId, setRejectingSurveyId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState<string>('');
  
  // Filtered list
  const filteredSurveys = surveys.filter((s) => {
    const surveyStatus = s.status || (s.isVerified ? 'APPROVED' : 'PENDING');
    if (filterStatus === 'ALL') return true;
    return surveyStatus === filterStatus;
  });

  const handleApprove = async (id: string) => {
    if (!currentUser) return;
    setIsProcessing(id);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await fetch(`/api/surveys/${encodeURIComponent(id)}/approve`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id,
          'x-user-email': currentUser.email,
        },
      });
      const result = await res.json();
      if (result.success) {
        setSuccessBanner('Hasil survei berhasil disetujui (ACC) dan telah dipublikasikan.');
        setTimeout(() => setSuccessBanner(null), 4000);
        await onRefreshData();
      } else {
        setErrorBanner('Gagal menyetujui survei: ' + (result.error || 'Terjadi kesalahan'));
        setTimeout(() => setErrorBanner(null), 5000);
      }
    } catch (e: any) {
      setErrorBanner('Gagal menghubungi server: ' + e.message);
      setTimeout(() => setErrorBanner(null), 5000);
    } finally {
      setIsProcessing(null);
    }
  };

  const handleRejectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !rejectingSurveyId) return;
    
    const id = rejectingSurveyId;
    setIsProcessing(id);
    setErrorBanner(null);
    setSuccessBanner(null);
    try {
      const res = await fetch(`/api/surveys/${encodeURIComponent(id)}/reject`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id,
          'x-user-email': currentUser.email,
        },
        body: JSON.stringify({ reason: rejectReason.trim() }),
      });
      const result = await res.json();
      if (result.success) {
        setRejectingSurveyId(null);
        setRejectReason('');
        setSuccessBanner('Hasil survei telah ditolak.');
        setTimeout(() => setSuccessBanner(null), 4000);
        await onRefreshData();
      } else {
        setErrorBanner('Gagal menolak survei: ' + (result.error || 'Terjadi kesalahan'));
        setTimeout(() => setErrorBanner(null), 5000);
      }
    } catch (e: any) {
      setErrorBanner('Gagal menghubungi server: ' + e.message);
      setTimeout(() => setErrorBanner(null), 5000);
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Intro section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center space-x-2">
            <Clock className="w-5 h-5 text-amber-500 animate-pulse" />
            <span>Antrean Persetujuan Survei (ACC Admin)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Gunakan panel ini untuk memverifikasi entri survei pasar dari Petugas Lapangan sebelum data dipublikasikan ke Dasbor Publik.
          </p>
        </div>

        {/* Quick status tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 self-start sm:self-auto">
          {(['PENDING', 'APPROVED', 'REJECTED', 'ALL'] as const).map((status) => {
            const count = surveys.filter((s) => {
              const surveyStatus = s.status || (s.isVerified ? 'APPROVED' : 'PENDING');
              return status === 'ALL' ? true : surveyStatus === status;
            }).length;

            return (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                  filterStatus === status
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {status === 'PENDING' && `Menunggu (${count})`}
                {status === 'APPROVED' && `Disetujui (${count})`}
                {status === 'REJECTED' && `Ditolak (${count})`}
                {status === 'ALL' && `Semua (${count})`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Action Banners */}
      {successBanner && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2 animate-pulse">
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successBanner}</span>
        </div>
      )}

      {errorBanner && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{errorBanner}</span>
        </div>
      )}

      {/* Main survey listing card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {filteredSurveys.length === 0 ? (
          <div className="p-12 text-center max-w-md mx-auto space-y-4">
            {filterStatus === 'PENDING' ? (
              <>
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Semua Survei Selesai Diproses!</h3>
                <p className="text-xs text-slate-500">
                  Tidak ada data survei baru yang memerlukan peninjauan saat ini. Semua laporan lapangan telah disetujui atau ditolak.
                </p>
              </>
            ) : (
              <>
                <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">Tidak Ada Data Ditemukan</h3>
                <p className="text-xs text-slate-500">
                  Belum ada data survei untuk filter status "{filterStatus === 'APPROVED' ? 'Disetujui' : filterStatus === 'REJECTED' ? 'Ditolak' : 'Semua'}".
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200/80 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Komoditas & Tanggal</th>
                  <th className="py-3 px-4">Lokasi Pasar</th>
                  <th className="py-3 px-4 text-right">Harga Survei</th>
                  <th className="py-3 px-4">Petugas Lapangan</th>
                  <th className="py-3 px-4 text-center">Stok & Catatan</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-center">Aksi Operasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 text-xs">
                {filteredSurveys.map((survey) => {
                  const status = survey.status || (survey.isVerified ? 'APPROVED' : 'PENDING');
                  const targetCommodity = commodities.find((c) => c.id === survey.commodityId);
                  
                  // Helper to compare price to HET thresholds
                  let alertText = '';
                  let alertBadge = null;
                  if (targetCommodity) {
                    if (survey.price > targetCommodity.maxPriceThreshold) {
                      alertText = `Melebihi HET Maks (Rp ${targetCommodity.maxPriceThreshold.toLocaleString('id-ID')})`;
                      alertBadge = 'bg-rose-100 text-rose-700 border-rose-200';
                    } else if (survey.price < targetCommodity.minPriceThreshold) {
                      alertText = `Di Bawah HAP Min (Rp ${targetCommodity.minPriceThreshold.toLocaleString('id-ID')})`;
                      alertBadge = 'bg-amber-100 text-amber-700 border-amber-200';
                    }
                  }

                  return (
                    <tr key={survey.id} className="hover:bg-slate-50/90 transition-colors">
                      {/* Commodity & Date */}
                      <td className="py-3.5 px-4 space-y-1">
                        <div className="font-bold text-slate-900 text-sm flex items-center space-x-1.5">
                          <ShoppingBag className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span>{survey.commodityName}</span>
                        </div>
                        <div className="flex items-center space-x-1 text-[11px] text-slate-500">
                          <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                          <span>Tanggal Survei: <strong>{survey.surveyDate || 'Hari Ini'}</strong></span>
                        </div>
                        <p className="text-[10px] text-slate-400">Kategori: {survey.category} / Satuan: {survey.unit}</p>
                      </td>

                      {/* Market */}
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        <div className="flex items-center space-x-1.5">
                          <Store className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{survey.marketName}</span>
                        </div>
                      </td>

                      {/* Proposed Price */}
                      <td className="py-3.5 px-4 text-right space-y-1">
                        <div className="font-extrabold text-sm text-slate-900">
                          Rp {survey.price.toLocaleString('id-ID')}
                        </div>
                        {alertBadge && (
                          <span className={`inline-block px-1.5 py-0.5 text-[9px] font-bold rounded border ${alertBadge}`}>
                            {alertText}
                          </span>
                        )}
                      </td>

                      {/* Surveyor */}
                      <td className="py-3.5 px-4 space-y-0.5">
                        <div className="font-bold text-slate-900 flex items-center space-x-1">
                          <User className="w-3 h-3 text-slate-400" />
                          <span>{survey.surveyorName}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium truncate max-w-[150px]">
                          {survey.surveyorId === 'usr-surveyor-active' ? 'petugas@pantauharga.go.id' : survey.surveyorId}
                        </div>
                      </td>

                      {/* Stock & Notes */}
                      <td className="py-3.5 px-4 max-w-[200px]">
                        <div className="space-y-1.5">
                          <div className="flex items-center space-x-1.5">
                            <span className="text-[10px] font-bold text-slate-500">Stok:</span>
                            <span className={`px-2 py-0.5 text-[10px] font-extrabold rounded-full ${
                              survey.stockStatus === 'Melimpah' || survey.stockStatus === 'Cukup'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-rose-50 text-rose-700 border border-rose-200'
                            }`}>
                              {survey.stockStatus}
                            </span>
                          </div>
                          {survey.notes ? (
                            <div className="flex items-start space-x-1 p-1.5 bg-slate-50 rounded-lg border border-slate-200">
                              <MessageSquare className="w-3 h-3 text-slate-400 mt-0.5 shrink-0" />
                              <p className="text-[10px] text-slate-600 italic line-clamp-2" title={survey.notes}>
                                "{survey.notes}"
                              </p>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic">Tidak ada catatan</span>
                          )}
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4 text-center">
                        {status === 'APPROVED' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            <span>APPROVED</span>
                          </span>
                        )}
                        {status === 'REJECTED' && (
                          <div className="space-y-1">
                            <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-bold text-rose-800 bg-rose-50 border border-rose-200 rounded-full">
                              <XCircle className="w-3.5 h-3.5 text-rose-600" />
                              <span>REJECTED</span>
                            </span>
                            {survey.rejectedReason && (
                              <p className="text-[10px] text-rose-600 font-medium max-w-[120px] mx-auto truncate" title={survey.rejectedReason}>
                                Alasan: {survey.rejectedReason}
                              </p>
                            )}
                          </div>
                        )}
                        {status === 'PENDING' && (
                          <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-full animate-pulse">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>PENDING ACC</span>
                          </span>
                        )}
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 text-center">
                        {status === 'PENDING' ? (
                          <div className="flex items-center justify-center space-x-2">
                            <button
                              onClick={() => handleApprove(survey.id)}
                              disabled={isProcessing !== null}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[11px] shadow-sm transition-all disabled:opacity-50"
                            >
                              {isProcessing === survey.id ? 'ACC...' : 'ACC / Setujui'}
                            </button>
                            <button
                              onClick={() => {
                                setRejectingSurveyId(survey.id);
                                setRejectReason('');
                              }}
                              disabled={isProcessing !== null}
                              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold rounded-lg text-[11px] transition-all disabled:opacity-50"
                            >
                              Tolak
                            </button>
                          </div>
                        ) : status === 'APPROVED' ? (
                          <span className="text-[10px] text-slate-400">
                            Disetujui oleh <br /><strong>{survey.approvedBy || 'Admin'}</strong>
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-400 italic">Ditolak</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reject Dialog Overlay */}
      {rejectingSurveyId && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 text-rose-400 animate-pulse" />
                <h4 className="font-bold text-sm">Tolak Pengajuan Harga Survei</h4>
              </div>
              <button
                onClick={() => setRejectingSurveyId(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRejectSubmit}>
              <div className="p-5 space-y-4">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Apakah Anda yakin ingin menolak pengajuan data survei harga ini? Petugas pengirim akan menerima notifikasi status penolakan. Mohon tuliskan alasan penolakan di bawah ini:
                </p>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Alasan Penolakan:
                  </label>
                  <textarea
                    value={rejectReason}
                    onChange={(e) => setRejectReason(e.target.value)}
                    required
                    placeholder="Contoh: Nominal harga salah ketik / kurang rasional, Foto bukti buram atau tidak sesuai..."
                    rows={3}
                    className="w-full p-2.5 text-xs bg-white border border-slate-300 rounded-xl font-medium text-slate-900 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500"
                  />
                </div>
              </div>
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setRejectingSurveyId(null)}
                  className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold rounded-xl border border-slate-300 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isProcessing !== null}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-md transition-colors"
                >
                  {isProcessing ? 'Memproses...' : 'Tolak & Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
