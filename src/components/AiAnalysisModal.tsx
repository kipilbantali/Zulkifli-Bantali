import React, { useState } from 'react';
import { AiAnalysisResult } from '../types';
import { Sparkles, AlertTriangle, TrendingUp, TrendingDown, ShieldAlert, CheckCircle2, RefreshCw } from 'lucide-react';

interface AiAnalysisModalProps {
  analysis: AiAnalysisResult | null;
  onRefreshAi: () => Promise<void>;
}

export const AiAnalysisModal: React.FC<AiAnalysisModalProps> = ({ analysis, onRefreshAi }) => {
  const [loading, setLoading] = useState<boolean>(false);

  const handleRefresh = async () => {
    setLoading(true);
    try {
      await onRefreshAi();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 text-white rounded-2xl border border-purple-800/50 p-6 shadow-2xl mb-8 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 right-0 -mt-12 -mr-12 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-64 h-64 bg-teal-600/20 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-purple-800/40 gap-3 relative z-10">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-gradient-to-tr from-purple-600 to-indigo-600 text-white rounded-xl shadow-lg shadow-purple-900/50">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-white flex items-center space-x-2">
              <span>Analisis Inteligensi Pasar Gemini AI</span>
              <span className="px-2.5 py-0.5 text-[10px] font-bold text-purple-300 bg-purple-950/80 border border-purple-700/60 rounded-full uppercase">
                Pemkab AI
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Rangkuman eksekutif inflasi pangan dan deteksi anomali lonjakan harga
            </p>
          </div>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>{loading ? 'Menganalisis Data...' : 'Jalankan Analisis Terbaru'}</span>
        </button>
      </div>

      {analysis ? (
        <div className="mt-5 space-y-5 relative z-10 text-xs">
          {/* Executive Headline & Risk Gauge */}
          <div className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-purple-950/40 border border-purple-800/40 rounded-xl gap-3">
            <div>
              <span className="text-[10px] font-bold text-purple-400 uppercase tracking-wider">Headline Utama</span>
              <h4 className="text-base font-extrabold text-purple-100">{analysis.headline}</h4>
              <p className="text-slate-300 mt-1 leading-relaxed text-xs">{analysis.summary}</p>
            </div>

            <div className="shrink-0 flex items-center space-x-2 px-3 py-2 bg-slate-950 border border-purple-800/60 rounded-xl">
              <ShieldAlert
                className={`w-5 h-5 ${
                  analysis.riskLevel === 'WASPADA' || analysis.riskLevel === 'TINGGI'
                    ? 'text-amber-400'
                    : 'text-emerald-400'
                }`}
              />
              <div>
                <div className="text-[10px] text-slate-400">Tingkat Risiko Inflasi:</div>
                <div
                  className={`font-black text-xs ${
                    analysis.riskLevel === 'WASPADA' || analysis.riskLevel === 'TINGGI'
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}
                >
                  {analysis.riskLevel}
                </div>
              </div>
            </div>
          </div>

          {/* Top Spikes & Drops Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Spikes */}
            <div className="bg-slate-950/60 border border-rose-900/40 p-4 rounded-xl">
              <h5 className="font-bold text-rose-400 text-xs flex items-center space-x-1.5 mb-2">
                <TrendingUp className="w-4 h-4" />
                <span>Anomali Lonjakan Harga Teridentifikasi</span>
              </h5>
              <div className="space-y-2">
                {analysis.topSpikes.length > 0 ? (
                  analysis.topSpikes.map((item, idx) => (
                    <div key={idx} className="p-2.5 bg-rose-950/30 border border-rose-800/30 rounded-lg">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-white">{item.name}</span>
                        <span className="text-rose-400">{item.change}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{item.reason}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500">Tidak ada anomali lonjakan ekstrem saat ini.</p>
                )}
              </div>
            </div>

            {/* Drops */}
            <div className="bg-slate-950/60 border border-emerald-900/40 p-4 rounded-xl">
              <h5 className="font-bold text-emerald-400 text-xs flex items-center space-x-1.5 mb-2">
                <TrendingDown className="w-4 h-4" />
                <span>Penurunan Harga Paling Signifikan</span>
              </h5>
              <div className="space-y-2">
                {analysis.topDrops.length > 0 ? (
                  analysis.topDrops.map((item, idx) => (
                    <div key={idx} className="p-2.5 bg-emerald-950/30 border border-emerald-800/30 rounded-lg">
                      <div className="flex items-center justify-between font-bold">
                        <span className="text-white">{item.name}</span>
                        <span className="text-emerald-400">{item.change}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{item.reason}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-slate-500">Seluruh komoditas cenderung berada di posisi stabil.</p>
                )}
              </div>
            </div>
          </div>

          {/* Policy Recommendations */}
          <div className="bg-slate-950/60 border border-purple-800/40 p-4 rounded-xl">
            <h5 className="font-bold text-purple-300 text-xs flex items-center space-x-1.5 mb-2">
              <CheckCircle2 className="w-4 h-4 text-purple-400" />
              <span>Rekomendasi Kebijakan Taktis Pemerintah Daerah</span>
            </h5>
            <ul className="space-y-1.5 pl-2">
              {analysis.policyRecommendations.map((rec, idx) => (
                <li key={idx} className="text-slate-300 text-xs flex items-start space-x-2">
                  <span className="text-purple-400 font-bold">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="mt-6 text-center py-8 text-slate-400 text-xs">
          Klik "Jalankan Analisis Terbaru" untuk memproses data survei harga menggunakan Gemini AI.
        </div>
      )}
    </div>
  );
};
