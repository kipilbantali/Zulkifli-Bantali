import React from 'react';
import { Store, ShoppingBag, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { CommodityPriceSummary } from '../types';

interface MetricsCardsProps {
  totalMarkets: number;
  summaries: CommodityPriceSummary[];
  onSelectSpike: (commodityName: string) => void;
  onSelectDrop: (commodityName: string) => void;
}

export const MetricsCards: React.FC<MetricsCardsProps> = ({
  totalMarkets,
  summaries,
  onSelectSpike,
  onSelectDrop,
}) => {
  const totalCommodities = summaries.length;

  // Find highest spike
  const sortedBySpike = [...summaries].sort((a, b) => b.changePercent - a.changePercent);
  const highestSpike = sortedBySpike.length > 0 && sortedBySpike[0].changePercent > 0 ? sortedBySpike[0] : null;

  // Find highest drop
  const sortedByDrop = [...summaries].sort((a, b) => a.changePercent - b.changePercent);
  const highestDrop = sortedByDrop.length > 0 && sortedByDrop[0].changePercent < 0 ? sortedByDrop[0] : null;

  // Count threshold alerts
  const anomalyCount = summaries.filter((s) => s.alertLevel === 'ANOMALI_TINGGI' || s.alertLevel === 'WASPADA').length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {/* Total Markets & Commodities Card */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cakupan Pemantauan</span>
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <Store className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className="text-2xl font-extrabold text-slate-900">{totalMarkets}</span>
          <span className="text-xs text-slate-500 font-medium">Pasar Active</span>
          <span className="text-slate-300">|</span>
          <span className="text-2xl font-extrabold text-slate-900">{totalCommodities}</span>
          <span className="text-xs text-slate-500 font-medium">Komoditas</span>
        </div>
        <p className="text-xs text-slate-500 mt-2 flex items-center space-x-1">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          <span>Wilayah Kabupaten Terintegrasi</span>
        </p>
      </div>

      {/* Highest Price Spike Card */}
      <div
        onClick={() => highestSpike && onSelectSpike(highestSpike.commodityName)}
        className={`bg-white rounded-2xl p-5 border shadow-sm transition-all cursor-pointer ${
          highestSpike ? 'border-rose-200 hover:border-rose-300 hover:shadow-rose-500/5' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-rose-600 uppercase tracking-wider">Lonjakan Tertinggi</span>
          <div className="p-2.5 bg-rose-50 text-rose-600 rounded-xl">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
        {highestSpike ? (
          <div>
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 truncate max-w-[140px]">{highestSpike.commodityName}</h4>
              <span className="px-2 py-0.5 text-xs font-bold text-rose-700 bg-rose-100 rounded-full">
                +{highestSpike.changePercent}%
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1 font-semibold">
              Rp {highestSpike.avgPrice.toLocaleString('id-ID')} /{highestSpike.unit}
            </p>
            <p className="text-[11px] text-slate-600 mt-1 truncate">
              Termahal di <span className="font-semibold text-rose-700">{highestSpike.highestMarketName}</span>
            </p>
          </div>
        ) : (
          <p className="text-xs text-slate-400">Tidak ada kenaikan signifikan saat ini.</p>
        )}
      </div>

      {/* Highest Price Drop Card */}
      <div
        onClick={() => highestDrop && onSelectDrop(highestDrop.commodityName)}
        className={`bg-white rounded-2xl p-5 border shadow-sm transition-all cursor-pointer ${
          highestDrop ? 'border-emerald-200 hover:border-emerald-300 hover:shadow-emerald-500/5' : 'border-slate-200'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Penurunan Terbesar</span>
          <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
            <TrendingDown className="w-5 h-5" />
          </div>
        </div>
        {highestDrop ? (
          <div>
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 truncate max-w-[140px]">{highestDrop.commodityName}</h4>
              <span className="px-2 py-0.5 text-xs font-bold text-emerald-700 bg-emerald-100 rounded-full">
                {highestDrop.changePercent}%
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-1 font-semibold">
              Rp {highestDrop.avgPrice.toLocaleString('id-ID')} /{highestDrop.unit}
            </p>
            <p className="text-[11px] text-slate-600 mt-1 truncate">
              Termurah di <span className="font-semibold text-emerald-700">{highestDrop.lowestMarketName}</span>
            </p>
          </div>
        ) : (
          <p className="text-xs text-slate-400">Tidak ada penurunan signifikan saat ini.</p>
        )}
      </div>

      {/* Threshold Anomaly Alert Card */}
      <div className="bg-white rounded-2xl p-5 border border-amber-200/80 shadow-sm hover:shadow-md transition-shadow">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-amber-700 uppercase tracking-wider">Peringatan Ambang (HET)</span>
          <div className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
        <div className="flex items-baseline space-x-2">
          <span className={`text-2xl font-extrabold ${anomalyCount > 0 ? 'text-amber-600' : 'text-slate-700'}`}>
            {anomalyCount}
          </span>
          <span className="text-xs text-slate-500 font-medium">Komoditas Waspada</span>
        </div>
        <p className="text-[11px] text-slate-500 mt-2">
          {anomalyCount > 0
            ? 'Melebihi HET / Batas Harga Eceran Tertinggi'
            : 'Seluruh komoditas berada dalam batas wajar'}
        </p>
      </div>
    </div>
  );
};
