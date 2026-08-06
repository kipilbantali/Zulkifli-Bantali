import React, { useState } from 'react';
import { Market, MatrixRow } from '../types';
import { Store, Award, AlertCircle, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface PriceMatrixProps {
  matrixRows: MatrixRow[];
  markets: Market[];
  onOpenSurveyModal: (commodityId?: string, marketId?: string) => void;
  selectedMonth: string;
  selectedYear: string;
}

export const PriceMatrix: React.FC<PriceMatrixProps> = ({
  matrixRows,
  markets,
  onOpenSurveyModal,
  selectedMonth,
  selectedYear,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('SEMUA');

  const getMonthName = (monthStr: string) => {
    const months: Record<string, string> = {
      '01': 'Januari',
      '02': 'Februari',
      '03': 'Maret',
      '04': 'April',
      '05': 'Mei',
      '06': 'Juni',
      '07': 'Juli',
      '08': 'Agustus',
      '09': 'September',
      '10': 'Oktober',
      '11': 'November',
      '12': 'Desember',
    };
    return months[monthStr] || 'Juli';
  };

  const categories = ['SEMUA', 'Sembako', 'Bumbu Dapur', 'Daging & Unggas', 'Minyak & Gula', 'Sayuran & Lainnya'];

  const filteredRows = matrixRows.filter((row) =>
    selectedCategory === 'SEMUA' ? true : row.category === selectedCategory
  );

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden mb-6">
      {/* Header */}
      <div className="p-4 sm:p-6 bg-slate-50/70 border-b border-slate-200/80 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <span>Matriks Perbandingan Harga Antar Pasar</span>
            <span className="px-2.5 py-0.5 text-xs font-semibold text-teal-700 bg-teal-100 rounded-full">
              {markets.length} Pasar
            </span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Mendeteksi disparitas harga antar pasar di tingkat kecamatan periode {getMonthName(selectedMonth)} {selectedYear}
          </p>
        </div>

        {/* Category Selector & Legend */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-700 font-semibold"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === 'SEMUA' ? 'Semua Kategori' : cat}
              </option>
            ))}
          </select>

          <div className="flex items-center space-x-2 text-[11px] font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></span>
              <span>Pasar Termurah</span>
            </span>
            <span>•</span>
            <span className="flex items-center space-x-1">
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-full"></span>
              <span>Pasar Termahal</span>
            </span>
          </div>
        </div>
      </div>

      {/* Grid Table (Desktop View) */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[800px]">
          <thead>
            <tr className="bg-slate-100/80 border-b border-slate-200 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
              <th className="py-3.5 px-4 sticky left-0 bg-slate-100/95 z-10 w-48 border-r border-slate-200">
                Komoditas & Satuan
              </th>
              <th className="py-3.5 px-4 text-right border-r border-slate-200 bg-slate-100/80 w-32">
                Rata-rata Kab.
              </th>
              {markets.map((mkt) => (
                <th key={mkt.id} className="py-3.5 px-4 text-center border-r border-slate-200 min-w-[130px]">
                  <div className="font-bold text-slate-900 truncate">{mkt.name}</div>
                  <div className="text-[10px] text-slate-500 font-normal truncate">{mkt.district}</div>
                </th>
              ))}
              <th className="py-3.5 px-4 text-center min-w-[120px]">Disparitas (Selisih)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200/80 text-xs">
            {filteredRows.map((row) => {
              // Calculate difference between cheapest and most expensive
              const cheapestPrice = row.marketPrices[row.cheapestMarketId] || row.avgPrice;
              const expensivePrice = row.marketPrices[row.mostExpensiveMarketId] || row.avgPrice;
              const disparityAmount = expensivePrice - cheapestPrice;
              const disparityPercent = cheapestPrice > 0 ? ((disparityAmount / cheapestPrice) * 100).toFixed(1) : '0';

              return (
                <tr key={row.commodityId} className="hover:bg-slate-50/80 transition-colors">
                  {/* Sticky Commodity Header */}
                  <td className="py-3 px-4 font-bold text-slate-900 sticky left-0 bg-white/95 z-10 border-r border-slate-200 shadow-sm">
                    <div>{row.commodityName}</div>
                    <div className="text-[10px] text-slate-500 font-medium">Satuan: {row.unit}</div>
                  </td>

                  {/* Avg Price */}
                  <td className="py-3 px-4 text-right font-extrabold text-slate-900 border-r border-slate-200 bg-slate-50/50">
                    Rp {row.avgPrice.toLocaleString('id-ID')}
                  </td>

                  {/* Price Cells per Market */}
                  {markets.map((mkt) => {
                    const price = row.marketPrices[mkt.id] || row.avgPrice;
                    const isCheapest = mkt.id === row.cheapestMarketId && markets.length > 1;
                    const isExpensive = mkt.id === row.mostExpensiveMarketId && markets.length > 1;

                    return (
                      <td
                        key={mkt.id}
                        onClick={() => onOpenSurveyModal(row.commodityId, mkt.id)}
                        title="Klik untuk memperbarui data survei pasar ini"
                        className={`py-3 px-3 text-center border-r border-slate-200 cursor-pointer transition-all hover:bg-slate-100 ${
                          isCheapest
                            ? 'bg-emerald-50/90 text-emerald-950'
                            : isExpensive
                            ? 'bg-rose-50/90 text-rose-950'
                            : ''
                        }`}
                      >
                        <div className="font-bold text-xs">Rp {price.toLocaleString('id-ID')}</div>
                        {isCheapest && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-800 bg-emerald-200 rounded">
                            Termurah
                          </span>
                        )}
                        {isExpensive && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 text-[9px] font-extrabold text-rose-800 bg-rose-200 rounded">
                            Termahal
                          </span>
                        )}
                      </td>
                    );
                  })}

                  {/* Disparity Cell */}
                  <td className="py-3 px-4 text-center">
                    <div className="font-bold text-slate-800">
                      Rp {disparityAmount.toLocaleString('id-ID')}
                    </div>
                    <span className="text-[10px] font-semibold text-slate-500">
                      ({disparityPercent}% Gap)
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Matrix Card-Based List (Mobile View) */}
      <div className="block md:hidden divide-y divide-slate-100">
        {filteredRows.map((row) => {
          const cheapestPrice = row.marketPrices[row.cheapestMarketId] || row.avgPrice;
          const expensivePrice = row.marketPrices[row.mostExpensiveMarketId] || row.avgPrice;
          const disparityAmount = expensivePrice - cheapestPrice;
          const disparityPercent = cheapestPrice > 0 ? ((disparityAmount / cheapestPrice) * 100).toFixed(1) : '0';

          return (
            <div key={row.commodityId} className="p-4 bg-white">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{row.commodityName}</h4>
                  <span className="text-[11px] text-slate-500">Satuan: {row.unit}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-medium block">Rata-rata Kab.</span>
                  <span className="text-xs font-extrabold text-teal-700">
                    Rp {row.avgPrice.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Markets Price List */}
              <div className="space-y-1.5 my-3">
                {markets.map((mkt) => {
                  const price = row.marketPrices[mkt.id] || row.avgPrice;
                  const isCheapest = mkt.id === row.cheapestMarketId && markets.length > 1;
                  const isExpensive = mkt.id === row.mostExpensiveMarketId && markets.length > 1;

                  return (
                    <div
                      key={mkt.id}
                      onClick={() => onOpenSurveyModal(row.commodityId, mkt.id)}
                      className={`flex items-center justify-between p-2 rounded-lg border transition-all cursor-pointer hover:bg-slate-50 ${
                        isCheapest
                          ? 'bg-emerald-50/60 border-emerald-200/60'
                          : isExpensive
                          ? 'bg-rose-50/60 border-rose-200/60'
                          : 'bg-slate-50/50 border-slate-100'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="text-[11px] font-semibold text-slate-800">{mkt.name}</span>
                        <span className="text-[9px] text-slate-500">{mkt.district}</span>
                      </div>
                      <div className="flex items-center space-x-1.5">
                        <span className="font-bold text-slate-900 text-xs">
                          Rp {price.toLocaleString('id-ID')}
                        </span>
                        {isCheapest && (
                          <span className="px-1 py-0.5 text-[8px] font-extrabold text-emerald-800 bg-emerald-100 rounded">
                            Min
                          </span>
                        )}
                        {isExpensive && (
                          <span className="px-1 py-0.5 text-[8px] font-extrabold text-rose-800 bg-rose-100 rounded">
                            Max
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Disparity Box */}
              <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-xl border border-slate-200/40 text-xs">
                <div className="flex items-center space-x-1.5 text-slate-600 font-medium">
                  <AlertCircle className="w-4 h-4 text-slate-400" />
                  <span>Disparitas (Selisih Maks - Min)</span>
                </div>
                <div className="text-right">
                  <span className={`font-black ${disparityAmount > 0 ? 'text-rose-600' : 'text-slate-800'}`}>
                    Rp {disparityAmount.toLocaleString('id-ID')}
                  </span>
                  <span className="text-[10px] text-slate-500 font-bold block">
                    ({disparityPercent}% Selisih)
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
