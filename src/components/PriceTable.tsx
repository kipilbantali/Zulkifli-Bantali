import React, { useState } from 'react';
import {
  Search,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Camera,
  AlertCircle,
  Eye,
  RefreshCw,
  Clock,
  Store,
} from 'lucide-react';
import { CommodityPriceSummary, Market, PriceSurvey } from '../types';

interface PriceTableProps {
  summaries: CommodityPriceSummary[];
  markets: Market[];
  surveys: PriceSurvey[];
  onOpenSurveyModal: (commodityId?: string, marketId?: string) => void;
  lastUpdatedId?: string;
}

export const PriceTable: React.FC<PriceTableProps> = ({
  summaries,
  markets,
  surveys,
  onOpenSurveyModal,
  lastUpdatedId,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('SEMUA');
  const [selectedStatus, setSelectedStatus] = useState<string>('SEMUA');
  const [selectedSurveyPhoto, setSelectedSurveyPhoto] = useState<{
    url: string;
    commodity: string;
    market: string;
    price: number;
  } | null>(null);

  const categories = ['SEMUA', 'Sembako', 'Bumbu Dapur', 'Daging & Unggas', 'Minyak & Gula', 'Sayuran & Lainnya'];

  // Filter summaries
  const filteredSummaries = summaries.filter((item) => {
    const matchesSearch =
      item.commodityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'SEMUA' || item.category === selectedCategory;
    const matchesStatus =
      selectedStatus === 'SEMUA' ||
      (selectedStatus === 'NAIK' && item.status === 'NAIK') ||
      (selectedStatus === 'TURUN' && item.status === 'TURUN') ||
      (selectedStatus === 'STABIL' && item.status === 'STABIL') ||
      (selectedStatus === 'ANOMALI' && item.alertLevel !== 'NORMAL');

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Find latest survey photo for a commodity
  const getLatestPhoto = (commodityId: string) => {
    const s = surveys.find((survey) => survey.commodityId === commodityId && survey.photoUrl);
    return s ? s.photoUrl : null;
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
      {/* Table Header Controls */}
      <div className="p-4 sm:p-6 bg-slate-50/70 border-b border-slate-200/80 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <span>Hasil Pemantauan Harga Real-Time</span>
            <span className="px-2.5 py-0.5 text-xs font-semibold text-emerald-700 bg-emerald-100 rounded-full">
              {filteredSummaries.length} Komoditas
            </span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Perbandingan harga rata-rata kabupaten, pasar termurah, dan pasar termahal
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Cari komoditas..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          {/* Category Dropdown */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-700 font-medium"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'SEMUA' ? 'Semua Kategori' : cat}
              </option>
            ))}
          </select>

          {/* Status Dropdown */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-700 font-medium"
          >
            <option value="SEMUA">Semua Status</option>
            <option value="NAIK">Naik (Tinggi)</option>
            <option value="TURUN">Turun (Murah)</option>
            <option value="STABIL">Stabil</option>
            <option value="ANOMALI">Melebihi HET</option>
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-100/70 border-b border-slate-200/80 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              <th className="py-3 px-4">Komoditas & Satuan</th>
              <th className="py-3 px-4">Kategori</th>
              <th className="py-3 px-4 text-right">Harga Rata-rata</th>
              <th className="py-3 px-4 text-center">Selisih</th>
              <th className="py-3 px-4">Pasar Termurah</th>
              <th className="py-3 px-4">Pasar Termahal</th>
              <th className="py-3 px-4 text-center">Status HET</th>
              <th className="py-3 px-4 text-center">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/70 text-xs">
            {filteredSummaries.length > 0 ? (
              filteredSummaries.map((item) => {
                const photoUrl = getLatestPhoto(item.commodityId);
                const isRecentlyUpdated = lastUpdatedId === item.commodityId;

                return (
                  <tr
                    key={item.commodityId}
                    className={`hover:bg-slate-50/90 transition-colors ${
                      isRecentlyUpdated ? 'bg-amber-50/80 animate-pulse' : ''
                    }`}
                  >
                    {/* Commodity Name & Unit */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center space-x-3">
                        <div>
                          <div className="font-bold text-slate-900 text-sm flex items-center space-x-1.5">
                            <span>{item.commodityName}</span>
                            {item.alertLevel !== 'NORMAL' && (
                              <span
                                title="Peringatan: Melebihi Batas HET Maksimum"
                                className="inline-block w-2 h-2 rounded-full bg-rose-500 animate-ping"
                              />
                            )}
                          </div>
                          <span className="text-[11px] text-slate-500">
                            Satuan: <strong className="text-slate-700">{item.unit}</strong>
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded-md">
                        {item.category}
                      </span>
                    </td>

                    {/* Avg Price */}
                    <td className="py-3.5 px-4 text-right font-extrabold text-sm text-slate-900">
                      Rp {item.avgPrice.toLocaleString('id-ID')}
                    </td>

                    {/* Change % Badge */}
                    <td className="py-3.5 px-4 text-center">
                      {item.status === 'NAIK' ? (
                        <span className="inline-flex items-center space-x-0.5 px-2 py-0.5 text-[11px] font-bold text-rose-700 bg-rose-100 rounded-full">
                          <ArrowUpRight className="w-3.5 h-3.5" />
                          <span>+{item.changePercent}%</span>
                        </span>
                      ) : item.status === 'TURUN' ? (
                        <span className="inline-flex items-center space-x-0.5 px-2 py-0.5 text-[11px] font-bold text-emerald-700 bg-emerald-100 rounded-full">
                          <ArrowDownRight className="w-3.5 h-3.5" />
                          <span>{item.changePercent}%</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-0.5 px-2 py-0.5 text-[11px] font-semibold text-slate-600 bg-slate-100 rounded-full">
                          <Minus className="w-3.5 h-3.5" />
                          <span>0%</span>
                        </span>
                      )}
                    </td>

                    {/* Lowest Price Market */}
                    <td className="py-3.5 px-4">
                      <div className="text-slate-800 font-semibold text-[12px] flex items-center space-x-1">
                        <Store className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="truncate max-w-[130px]">{item.lowestMarketName}</span>
                      </div>
                      <p className="text-[11px] font-bold text-emerald-700">
                        Rp {item.lowestPrice.toLocaleString('id-ID')}
                      </p>
                    </td>

                    {/* Highest Price Market */}
                    <td className="py-3.5 px-4">
                      <div className="text-slate-800 font-semibold text-[12px] flex items-center space-x-1">
                        <Store className="w-3.5 h-3.5 text-rose-600" />
                        <span className="truncate max-w-[130px]">{item.highestMarketName}</span>
                      </div>
                      <p className="text-[11px] font-bold text-rose-700">
                        Rp {item.highestPrice.toLocaleString('id-ID')}
                      </p>
                    </td>

                    {/* HET Status */}
                    <td className="py-3.5 px-4 text-center">
                      {item.alertLevel === 'ANOMALI_TINGGI' ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-bold text-rose-800 bg-rose-100 border border-rose-300 rounded-full">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Di Atas HET</span>
                        </span>
                      ) : item.alertLevel === 'WASPADA' ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-300 rounded-full">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Mendekati HET</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-full">
                          <span>Normal</span>
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        {photoUrl && (
                          <button
                            onClick={() =>
                              setSelectedSurveyPhoto({
                                url: photoUrl,
                                commodity: item.commodityName,
                                market: item.lowestMarketName,
                                price: item.avgPrice,
                              })
                            }
                            title="Lihat Bukti Foto Sampel Pasar"
                            className="p-1.5 text-slate-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors border border-slate-200"
                          >
                            <Camera className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => onOpenSurveyModal(item.commodityId)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                        >
                          + Input
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500">
                  Tidak ada komoditas yang sesuai dengan pencarian / filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Photo Preview Modal */}
      {selectedSurveyPhoto && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm">Bukti Foto Sampel Komoditas</h4>
                <p className="text-xs text-slate-400">
                  {selectedSurveyPhoto.commodity} - {selectedSurveyPhoto.market}
                </p>
              </div>
              <button
                onClick={() => setSelectedSurveyPhoto(null)}
                className="text-slate-400 hover:text-white p-1"
              >
                ✕
              </button>
            </div>
            <div className="p-4 bg-slate-100">
              <img
                src={selectedSurveyPhoto.url}
                alt="Foto sampel"
                className="w-full h-56 object-cover rounded-xl shadow-inner border border-slate-300"
              />
              <div className="mt-3 flex items-center justify-between text-xs text-slate-700 font-semibold bg-white p-3 rounded-xl border border-slate-200">
                <span>Harga Terverifikasi:</span>
                <span className="text-emerald-700 font-extrabold text-sm">
                  Rp {selectedSurveyPhoto.price.toLocaleString('id-ID')}
                </span>
              </div>
            </div>
            <div className="p-3 bg-white border-t border-slate-200 text-right">
              <button
                onClick={() => setSelectedSurveyPhoto(null)}
                className="px-4 py-2 bg-slate-800 text-white text-xs font-semibold rounded-lg hover:bg-slate-700"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
