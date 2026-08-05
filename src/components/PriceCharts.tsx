import React, { useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  BarChart,
  Bar,
  ReferenceLine,
} from 'recharts';
import { CommodityPriceSummary, TrendDataPoint } from '../types';
import { LineChart as LineChartIcon, BarChart3, TrendingUp, AlertCircle } from 'lucide-react';

interface PriceChartsProps {
  trendData: TrendDataPoint[];
  summaries: CommodityPriceSummary[];
}

export const PriceCharts: React.FC<PriceChartsProps> = ({ trendData, summaries }) => {
  const [selectedCommodityKey, setSelectedCommodityKey] = useState<string>('Cabai Rawit Merah');

  // Available commodity keys in trendData
  const availableKeys = [
    'Beras Medium',
    'Cabai Rawit Merah',
    'Bawang Merah',
    'Daging Ayam Ras',
    'Minyak Goreng Sawit Kemasan',
    'Gula Pasir Kristal Putih',
  ];

  // Bar chart data comparing avg price vs max threshold
  const barChartData = summaries.slice(0, 8).map((item) => ({
    name: item.commodityName,
    hargaRata: item.avgPrice,
    hetMaks: item.maxThreshold,
    alert: item.alertLevel !== 'NORMAL',
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
      {/* Historical Price Line Chart */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
              <LineChartIcon className="w-4 h-4 text-emerald-600" />
              <span>Grafik Tren Harga Harian (14 Hari Terakhir)</span>
            </h3>
            <p className="text-xs text-slate-500">Pergerakan histori rata-rata kabupaten</p>
          </div>

          {/* Commodity Selector for Chart */}
          <select
            value={selectedCommodityKey}
            onChange={(e) => setSelectedCommodityKey(e.target.value)}
            className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          >
            {availableKeys.map((key) => (
              <option key={key} value={key}>
                {key}
              </option>
            ))}
          </select>
        </div>

        {/* Recharts LineChart */}
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="formattedDate" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={(val) => `Rp ${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: any) => [`Rp ${Number(value).toLocaleString('id-ID')}`, selectedCommodityKey]}
                labelFormatter={(label) => `Tanggal: ${label}`}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                  border: 'none',
                }}
              />
              <Line
                type="monotone"
                dataKey={selectedCommodityKey}
                stroke="#059669"
                strokeWidth={3}
                dot={{ r: 4, fill: '#059669', stroke: '#fff', strokeWidth: 2 }}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Comparison against HET (Harga Eceran Tertinggi) Bar Chart */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm flex flex-col justify-between">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <BarChart3 className="w-4 h-4 text-amber-600" />
            <span>Perbandingan Harga vs Batas HET Maksimum</span>
          </h3>
          <p className="text-xs text-slate-500">Mendeteksi komoditas yang melampaui batas kewajaran</p>
        </div>

        {/* Recharts BarChart */}
        <div className="w-full h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={barChartData} margin={{ top: 10, right: 10, left: 10, bottom: 35 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 10, fill: '#475569' }}
                interval={0}
                angle={-20}
                textAnchor="end"
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickFormatter={(val) => `Rp ${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                formatter={(value: any, name: any) => [
                  `Rp ${Number(value).toLocaleString('id-ID')}`,
                  name === 'hargaRata' ? 'Harga Rata-rata' : 'Batas HET',
                ]}
                contentStyle={{
                  backgroundColor: '#0f172a',
                  borderRadius: '12px',
                  color: '#fff',
                  fontSize: '12px',
                  border: 'none',
                }}
              />
              <Legend verticalAlign="top" wrapperStyle={{ fontSize: '12px', paddingBottom: '10px' }} />
              <Bar dataKey="hargaRata" name="Harga Rata-rata" fill="#0284c7" radius={[6, 6, 0, 0]} />
              <Bar dataKey="hetMaks" name="Batas HET Maksimum" fill="#f43f5e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
