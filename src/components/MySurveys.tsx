import React, { useState } from 'react';
import { PriceSurvey, UserProfile, Market, Commodity } from '../types';
import {
  FileText,
  Calendar,
  Store,
  ShoppingBag,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Search,
  Filter,
} from 'lucide-react';

interface MySurveysProps {
  surveys: PriceSurvey[];
  currentUser: UserProfile | null;
  markets: Market[];
  commodities: Commodity[];
}

export const MySurveys: React.FC<MySurveysProps> = ({
  surveys,
  currentUser,
  markets,
  commodities,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');

  if (!currentUser) {
    return (
      <div className="bg-white p-12 text-center rounded-2xl border border-slate-200/80 shadow-sm max-w-md mx-auto space-y-4">
        <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">Akses Terbatas</h3>
        <p className="text-xs text-slate-500">
          Silakan masuk/login terlebih dahulu untuk melihat riwayat pengajuan survei harga Anda.
        </p>
      </div>
    );
  }

  // Filter surveys matching current user
  const myRawSurveys = surveys.filter((s) => {
    const isMySurveyorId = s.surveyorId === currentUser.id;
    const isMyEmail = s.surveyorId === currentUser.email || s.surveyorName?.toLowerCase() === currentUser.name?.toLowerCase();
    // Fallback comparison for default active surveyor
    const isDefaultSurveyor = currentUser.role === 'PETUGAS' && s.surveyorId === 'usr-surveyor-active';
    return isMySurveyorId || isMyEmail || isDefaultSurveyor;
  });

  const filteredSurveys = myRawSurveys.filter((s) => {
    const status = s.status || (s.isVerified ? 'APPROVED' : 'PENDING');
    
    // Status filter
    if (statusFilter !== 'ALL' && status !== statusFilter) return false;

    // Search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const matchesCommodity = s.commodityName.toLowerCase().includes(term);
      const matchesMarket = s.marketName.toLowerCase().includes(term);
      const matchesNotes = s.notes?.toLowerCase().includes(term) || false;
      return matchesCommodity || matchesMarket || matchesNotes;
    }

    return true;
  });

  return (
    <div className="space-y-6" id="my-surveys-container">
      {/* Header card */}
      <div className="bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <div className="bg-blue-500/20 p-2 rounded-xl border border-blue-500/30">
              <FileText className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Riwayat Pengajuan Survei Saya</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Berikut adalah daftar seluruh data survei harga pangan yang telah Anda input beserta status ACC Admin.
              </p>
            </div>
          </div>
        </div>

        {/* User Stats summary */}
        <div className="flex gap-3 text-xs bg-slate-950/80 p-3 rounded-xl border border-slate-800 self-start md:self-auto">
          <div>
            <span className="text-slate-400 block font-medium">Total Input</span>
            <strong className="text-sm font-extrabold text-white">{myRawSurveys.length}</strong>
          </div>
          <div className="w-px bg-slate-800"></div>
          <div>
            <span className="text-emerald-400 block font-medium">Disetujui</span>
            <strong className="text-sm font-extrabold text-emerald-400">
              {myRawSurveys.filter((s) => (s.status || (s.isVerified ? 'APPROVED' : 'PENDING')) === 'APPROVED').length}
            </strong>
          </div>
          <div className="w-px bg-slate-800"></div>
          <div>
            <span className="text-amber-400 block font-medium">Pending ACC</span>
            <strong className="text-sm font-extrabold text-amber-400">
              {myRawSurveys.filter((s) => (s.status || (s.isVerified ? 'APPROVED' : 'PENDING')) === 'PENDING').length}
            </strong>
          </div>
        </div>
      </div>

      {/* Filter and Search controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Cari berdasarkan komoditas, pasar, atau catatan..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
          />
        </div>

        {/* Status Filter */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 shrink-0">
          {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                statusFilter === filter
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {filter === 'ALL' && 'Semua'}
              {filter === 'PENDING' && 'Pending ACC'}
              {filter === 'APPROVED' && 'Disetujui'}
              {filter === 'REJECTED' && 'Ditolak'}
            </button>
          ))}
        </div>
      </div>

      {/* Surveys List / Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {filteredSurveys.length === 0 ? (
          <div className="p-12 text-center max-w-md mx-auto space-y-4">
            <div className="w-12 h-12 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Tidak Ada Laporan Ditemukan</h3>
            <p className="text-xs text-slate-500">
              Belum ada riwayat laporan survei yang cocok dengan kriteria pencarian atau filter Anda.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-100/70 border-b border-slate-200/80 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                  <th className="py-3 px-4">Komoditas & Tanggal</th>
                  <th className="py-3 px-4">Lokasi Pasar</th>
                  <th className="py-3 px-4 text-right">Harga Input</th>
                  <th className="py-3 px-4 text-center">Stok</th>
                  <th className="py-3 px-4">Catatan Anda</th>
                  <th className="py-3 px-4 text-center">Status ACC</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 text-xs">
                {filteredSurveys.map((survey) => {
                  const status = survey.status || (survey.isVerified ? 'APPROVED' : 'PENDING');
                  const targetCommodity = commodities.find((c) => c.id === survey.commodityId);
                  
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
                        <p className="text-[10px] text-slate-400">Satuan: {survey.unit}</p>
                      </td>

                      {/* Market */}
                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        <div className="flex items-center space-x-1.5">
                          <Store className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>{survey.marketName}</span>
                        </div>
                      </td>

                      {/* Proposed Price */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="font-extrabold text-sm text-slate-900">
                          Rp {survey.price.toLocaleString('id-ID')}
                        </div>
                        {survey.previousPrice ? (
                          <p className="text-[10px] text-slate-400">
                            Sebelumnya: Rp {survey.previousPrice.toLocaleString('id-ID')}
                          </p>
                        ) : null}
                      </td>

                      {/* Stock Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span className={`inline-block px-2 py-0.5 text-[10px] font-extrabold rounded-full ${
                          survey.stockStatus === 'Melimpah' || survey.stockStatus === 'Cukup'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {survey.stockStatus}
                        </span>
                      </td>

                      {/* Notes */}
                      <td className="py-3.5 px-4 max-w-[200px]">
                        {survey.notes ? (
                          <p className="text-slate-600 italic">"{survey.notes}"</p>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">Tidak ada catatan</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        {status === 'APPROVED' && (
                          <div className="inline-flex flex-col items-center">
                            <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Disetujui (ACC)</span>
                            </span>
                            {survey.approvedBy && (
                              <span className="text-[9px] text-slate-400 mt-1 block">
                                oleh: {survey.approvedBy}
                              </span>
                            )}
                          </div>
                        )}
                        {status === 'REJECTED' && (
                          <div className="inline-flex flex-col items-center space-y-1">
                            <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-bold text-rose-800 bg-rose-50 border border-rose-200 rounded-full">
                              <XCircle className="w-3.5 h-3.5 text-rose-600" />
                              <span>Ditolak Admin</span>
                            </span>
                            {survey.rejectedReason && (
                              <div className="p-1.5 bg-rose-50 border border-rose-100 rounded text-[10px] text-rose-700 max-w-[130px] text-left leading-relaxed">
                                <strong>Alasan:</strong> {survey.rejectedReason}
                              </div>
                            )}
                          </div>
                        )}
                        {status === 'PENDING' && (
                          <div className="inline-flex flex-col items-center">
                            <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded-full animate-pulse">
                              <Clock className="w-3.5 h-3.5 text-amber-600" />
                              <span>Menunggu ACC</span>
                            </span>
                          </div>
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
    </div>
  );
};
