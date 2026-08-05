import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  RefreshCw,
  Clock,
  UserCheck,
  Tag,
  Store,
  ShieldCheck,
  LogIn,
  Edit3,
  CheckCircle2,
  Database,
  Filter,
} from 'lucide-react';
import { AuditLog } from '../types';

interface AuditLogViewerProps {
  onClose?: () => void;
  isEmbedded?: boolean;
}

export const AuditLogViewer: React.FC<AuditLogViewerProps> = ({ onClose, isEmbedded = false }) => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterAction, setFilterAction] = useState<string>('ALL');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/audit-logs');
      const data = await res.json();
      if (data.success) {
        setLogs(data.data);
      }
    } catch (err) {
      console.error('Gagal mengambil data log audit:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesSearch =
      log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.userEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.actionDetails.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (log.targetMarket && log.targetMarket.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (log.targetCommodity && log.targetCommodity.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesAction = filterAction === 'ALL' || log.actionType === filterAction;

    return matchesSearch && matchesAction;
  });

  const getActionBadge = (type: AuditLog['actionType']) => {
    switch (type) {
      case 'INPUT_SURVEY':
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full font-bold text-[11px]">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Input Survei Harga</span>
          </span>
        );
      case 'UPDATE_PRICE':
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-amber-100 text-amber-800 border border-amber-300 rounded-full font-bold text-[11px]">
            <Edit3 className="w-3.5 h-3.5 text-amber-600" />
            <span>Update Harga</span>
          </span>
        );
      case 'UPDATE_USER_PERMISSIONS':
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-purple-100 text-purple-800 border border-purple-300 rounded-full font-bold text-[11px]">
            <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
            <span>Izin Pengguna</span>
          </span>
        );
      case 'LOGIN':
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-sky-100 text-sky-800 border border-sky-300 rounded-full font-bold text-[11px]">
            <LogIn className="w-3.5 h-3.5 text-sky-600" />
            <span>Sesi Masuk</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-slate-100 text-slate-700 border border-slate-300 rounded-full font-medium text-[11px]">
            <Tag className="w-3.5 h-3.5 text-slate-500" />
            <span>Aktivitas</span>
          </span>
        );
    }
  };

  const content = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
      {/* Header */}
      <div className="bg-slate-950 p-5 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-teal-500/20 text-teal-400 border border-teal-500/40 rounded-xl">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-extrabold text-white">Log Audit Aktivitas Petugas</h3>
              <span className="inline-flex items-center space-x-1 px-2 py-0.5 text-[10px] font-bold text-teal-300 bg-teal-950 border border-teal-800 rounded-full">
                <Database className="w-3 h-3 text-teal-400" />
                <span>Supabase audit_logs</span>
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Rekam jejak digital input harga, perubahan tarif, dan otorisasi petugas secara akuntabel
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2 shrink-0">
          <button
            onClick={fetchLogs}
            disabled={loading}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-teal-400' : ''}`} />
            <span>Segarkan Log</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-lg border border-slate-700"
            >
              Tutup
            </button>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 bg-slate-900/90 border-b border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama petugas, email, atau komoditas..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>

        {/* Action Filter */}
        <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto">
          <Filter className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="text-xs text-slate-400 shrink-0">Jenis:</span>
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-xs text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-teal-500"
          >
            <option value="ALL">Semua Aktivitas</option>
            <option value="INPUT_SURVEY">Input Survei Harga</option>
            <option value="UPDATE_PRICE">Update Harga</option>
            <option value="UPDATE_USER_PERMISSIONS">Izin Pengguna</option>
            <option value="LOGIN">Sesi Masuk</option>
          </select>
        </div>
      </div>

      {/* Logs Table / Timeline List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-slate-400">
            <RefreshCw className="w-8 h-8 animate-spin text-teal-400 mb-2" />
            <p className="text-xs">Memuat riwayat log audit...</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-12 bg-slate-950/50 rounded-xl border border-slate-800/80 p-6">
            <FileText className="w-10 h-10 text-slate-600 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-300">Tidak ada log audit ditemukan</p>
            <p className="text-xs text-slate-500 mt-1">Coba ubah kata kunci pencarian atau filter jenis aktivitas</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/60 bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-4 hover:bg-slate-900/60 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                {/* Left Section: User info & Action */}
                <div className="flex items-start space-x-3">
                  <div className="p-2 bg-slate-800 rounded-lg shrink-0 mt-0.5">
                    <UserCheck className="w-4 h-4 text-teal-400" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-white">{log.userName}</span>
                      <span className="text-xs text-slate-400 font-mono">({log.userEmail})</span>
                      {getActionBadge(log.actionType)}
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-medium">
                      {log.actionDetails}
                    </p>

                    {(log.targetMarket || log.targetCommodity || log.priceRecorded) && (
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-1">
                        {log.targetMarket && (
                          <span className="flex items-center space-x-1">
                            <Store className="w-3.5 h-3.5 text-slate-500" />
                            <span>{log.targetMarket}</span>
                          </span>
                        )}
                        {log.targetCommodity && (
                          <span className="flex items-center space-x-1">
                            <Tag className="w-3.5 h-3.5 text-slate-500" />
                            <span>{log.targetCommodity}</span>
                          </span>
                        )}
                        {log.priceRecorded && (
                          <span className="font-mono text-emerald-400 font-bold bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/60">
                            Rp {log.priceRecorded.toLocaleString('id-ID')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Right Section: Timestamp & IP */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto text-right text-[11px] text-slate-400 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800/60">
                  <span className="flex items-center space-x-1 text-slate-300 font-mono">
                    <Clock className="w-3.5 h-3.5 text-teal-400" />
                    <span>
                      {new Date(log.createdAt).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </span>
                  </span>
                  {log.ipAddress && (
                    <span className="text-[10px] text-slate-500 font-mono mt-0.5">
                      IP: {log.ipAddress}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer Info */}
      <div className="p-3 bg-slate-950 border-t border-slate-800 text-center text-xs text-slate-500 flex justify-between items-center">
        <span>Menampilkan {filteredLogs.length} dari {logs.length} total entri audit</span>
        <span className="text-[11px] font-mono text-teal-400/80">
          Trigger Otomatis Postgres (trg_audit_price_survey)
        </span>
      </div>
    </div>
  );

  if (isEmbedded) {
    return content;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-4xl h-[85vh] my-auto">
        {content}
      </div>
    </div>
  );
};
