import React from 'react';
import { CommodityPriceSummary, PriceSurvey } from '../types';
import { Download, FileText, Printer, FileSpreadsheet, X } from 'lucide-react';

interface ExportModalProps {
  summaries: CommodityPriceSummary[];
  surveys: PriceSurvey[];
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ summaries, surveys, onClose }) => {
  // Export as CSV
  const handleExportCSV = () => {
    const headers = [
      'Komoditas',
      'Kategori',
      'Satuan',
      'Harga Rata-Rata (Rp)',
      'Perubahan (%)',
      'Pasar Termurah',
      'Harga Termurah (Rp)',
      'Pasar Termahal',
      'Harga Termahal (Rp)',
      'Status HET',
      'Terakhir Update',
    ];

    const rows = summaries.map((s) => [
      `"${s.commodityName}"`,
      `"${s.category}"`,
      `"${s.unit}"`,
      s.avgPrice,
      `${s.changePercent}%`,
      `"${s.lowestMarketName}"`,
      s.lowestPrice,
      `"${s.highestMarketName}"`,
      s.highestPrice,
      `"${s.alertLevel}"`,
      `"${new Date(s.lastUpdated).toLocaleString('id-ID')}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Laporan_Harga_Pasar_Kabupaten_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Trigger Print / PDF
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Download className="w-5 h-5 text-emerald-400" />
            <h4 className="font-bold text-sm">Unduh & Cetak Laporan Survei</h4>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p className="text-xs text-slate-600 mb-2">
            Pilih format dokumen resmi yang dibutuhkan untuk arsip / laporan dinas:
          </p>

          <button
            onClick={handleExportCSV}
            className="w-full p-3.5 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 rounded-xl text-left flex items-center space-x-3 transition-colors group"
          >
            <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-lg group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-xs">Ekspor Format Excel / CSV</div>
              <p className="text-[11px] text-slate-500">Data mentah tabular komoditas & survei pasar</p>
            </div>
          </button>

          <button
            onClick={handlePrint}
            className="w-full p-3.5 bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-300 rounded-xl text-left flex items-center space-x-3 transition-colors group"
          >
            <div className="p-2.5 bg-teal-100 text-teal-700 rounded-lg group-hover:bg-teal-600 group-hover:text-white transition-colors">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <div className="font-bold text-slate-900 text-xs">Cetak Dokumen PDF Laporan Dinas</div>
              <p className="text-[11px] text-slate-500">Format siap cetak dengan kop resmi kabupaten</p>
            </div>
          </button>
        </div>

        <div className="p-3 bg-slate-50 border-t border-slate-200 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg hover:bg-slate-700"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
