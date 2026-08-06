import React, { useState } from 'react';
import { CommodityPriceSummary, PriceSurvey, Market, MatrixRow } from '../types';
import { Download, Printer, FileSpreadsheet, X, Settings, UserCheck, Eye, Sparkles } from 'lucide-react';

interface ExportModalProps {
  summaries: CommodityPriceSummary[];
  surveys: PriceSurvey[];
  markets: Market[];
  matrixRows: MatrixRow[];
  selectedMonth: string;
  selectedYear: string;
  onClose: () => void;
}

const MONTH_NAMES: Record<string, string> = {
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

export const ExportModal: React.FC<ExportModalProps> = ({
  summaries,
  surveys,
  markets,
  matrixRows,
  selectedMonth,
  selectedYear,
  onClose,
}) => {
  const [reportType, setReportType] = useState<'summary' | 'matrix'>('summary');
  const [kepalaDinasName, setKepalaDinasName] = useState<string>('H. Musyafir, S.IP, M.Si');
  const [kepalaDinasNip, setKepalaDinasNip] = useState<string>('19741203 199903 1 002');
  const [surveyorName, setSurveyorName] = useState<string>('Tim Satgas Pangan Boalemo');
  const [showConfig, setShowConfig] = useState<boolean>(false);

  const reportMonthName = MONTH_NAMES[selectedMonth] || 'Januari';
  const currentDateFormatted = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Export fully styled spreadsheet to Excel
  const handleExportExcel = () => {
    const reportTitle = reportType === 'summary' 
      ? `LAPORAN RINGKASAN PERKEMBANGAN HARGA KOMODITAS BAHAN POKOK`
      : `LAPORAN MATRIKS KOMPARASI HARGA ANTAR-PASAR`;

    let excelHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Laporan Resmi Dinas</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
        <meta http-equiv="content-type" content="text/plain; charset=UTF-8"/>
        <style>
          .header-kop { font-family: Arial, sans-serif; text-align: center; font-weight: bold; }
          .title-doc { font-family: Arial, sans-serif; text-align: center; font-weight: bold; font-size: 14px; }
          .table-data { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 11px; }
          .table-data th { background-color: #047857; color: #ffffff; font-weight: bold; border: 1px solid #000000; text-align: center; vertical-align: middle; padding: 6px; }
          .table-data td { border: 1px solid #000000; padding: 5px; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .font-bold { font-weight: bold; }
          .bg-gray { background-color: #f1f5f9; }
          .bg-green-light { background-color: #ecfdf5; color: #047857; }
          .bg-red-light { background-color: #fef2f2; color: #b91c1c; }
          .bg-yellow-light { background-color: #fef9c3; color: #a16207; }
        </style>
      </head>
      <body>
        <!-- Header Kop Surat Resmi -->
        <table width="100%">
          <tr>
            <td colspan="${reportType === 'summary' ? 10 : markets.length + 4}" align="center" style="font-size: 14px; font-weight: bold; font-family: Arial, sans-serif;">PEMERINTAH KABUPATEN BOALEMO</td>
          </tr>
          <tr>
            <td colspan="${reportType === 'summary' ? 10 : markets.length + 4}" align="center" style="font-size: 16px; font-weight: bold; text-transform: uppercase; font-family: Arial, sans-serif;">DINAS KOPERASI, UMKM, PERINDUSTRIAN DAN PERDAGANGAN</td>
          </tr>
          <tr>
            <td colspan="${reportType === 'summary' ? 10 : markets.length + 4}" align="center" style="font-size: 10px; color: #555555; border-bottom: 3px double #000000; padding-bottom: 8px; font-family: Arial, sans-serif;">
              Jl. Pahlawan No. 12, Kompleks Perkantoran Boalemo • Website: diskumperindag.boalemokab.go.id
            </td>
          </tr>
          <tr><td colspan="${reportType === 'summary' ? 10 : markets.length + 4}" style="height: 15px;"></td></tr>
          <tr>
            <td colspan="${reportType === 'summary' ? 10 : markets.length + 4}" align="center" style="font-size: 12px; font-weight: bold; text-transform: uppercase; font-family: Arial, sans-serif;">
              ${reportTitle}
            </td>
          </tr>
          <tr>
            <td colspan="${reportType === 'summary' ? 10 : markets.length + 4}" align="center" style="font-size: 11px; font-weight: bold; padding-bottom: 15px; font-family: Arial, sans-serif;">
              PERIODE LAPORAN: BULAN ${reportMonthName.toUpperCase()} ${selectedYear}
            </td>
          </tr>
        </table>

        <!-- Table Data -->
        <table class="table-data" border="1" style="border-collapse: collapse; font-family: Arial, sans-serif; font-size: 11px;">
    `;

    if (reportType === 'summary') {
      excelHtml += `
        <thead>
          <tr>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: center; padding: 6px; font-weight: bold;">No</th>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: left; padding: 6px; font-weight: bold;">Komoditas</th>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: center; padding: 6px; font-weight: bold;">Kategori</th>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: center; padding: 6px; font-weight: bold;">Satuan</th>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: right; padding: 6px; font-weight: bold;">Harga Rata-Rata (Rp)</th>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: right; padding: 6px; font-weight: bold;">Harga Sebelumnya (Rp)</th>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: right; padding: 6px; font-weight: bold;">Perubahan (%)</th>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: center; padding: 6px; font-weight: bold;">Status HET/HAP</th>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: left; padding: 6px; font-weight: bold;">Pasar Terendah</th>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: left; padding: 6px; font-weight: bold;">Pasar Tertinggi</th>
          </tr>
        </thead>
        <tbody>
      `;

      summaries.forEach((s, i) => {
        const changeSign = s.changePercent > 0 ? '+' : '';
        const changeColor = s.changePercent > 0 ? '#fef2f2' : s.changePercent < 0 ? '#ecfdf5' : '#ffffff';
        const changeTextColor = s.changePercent > 0 ? '#b91c1c' : s.changePercent < 0 ? '#047857' : '#000000';
        const hetBg = s.alertLevel === 'NORMAL' ? '#ecfdf5' : s.alertLevel === 'WASPADA' ? '#fef9c3' : '#fef2f2';
        const hetTextColor = s.alertLevel === 'NORMAL' ? '#047857' : s.alertLevel === 'WASPADA' ? '#a16207' : '#b91c1c';
        const hetStatusLabel = s.alertLevel === 'NORMAL' ? 'Sesuai HET' : s.alertLevel === 'WASPADA' ? 'Mendekati HET' : 'Melebihi HET';

        excelHtml += `
          <tr>
            <td align="center" style="border: 1px solid black;">${i + 1}</td>
            <td style="border: 1px solid black; font-weight: bold;">${s.commodityName}</td>
            <td align="center" style="border: 1px solid black;">${s.category}</td>
            <td align="center" style="border: 1px solid black;">${s.unit}</td>
            <td align="right" style="border: 1px solid black; font-weight: bold;">${s.avgPrice}</td>
            <td align="right" style="border: 1px solid black;">${s.prevAvgPrice || 0}</td>
            <td align="right" style="border: 1px solid black; background-color: ${changeColor}; color: ${changeTextColor}; font-weight: bold;">${changeSign}${s.changePercent.toFixed(1)}%</td>
            <td align="center" style="border: 1px solid black; background-color: ${hetBg}; color: ${hetTextColor}; font-weight: bold;">${hetStatusLabel}</td>
            <td style="border: 1px solid black; font-size: 10px;">${s.lowestMarketName} (Rp ${s.lowestPrice})</td>
            <td style="border: 1px solid black; font-size: 10px;">${s.highestMarketName} (Rp ${s.highestPrice})</td>
          </tr>
        `;
      });

      excelHtml += `</tbody>`;
    } else {
      excelHtml += `
        <thead>
          <tr>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: center; padding: 6px; font-weight: bold;">No</th>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: left; padding: 6px; font-weight: bold;">Komoditas</th>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: center; padding: 6px; font-weight: bold;">Satuan</th>
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: right; padding: 6px; font-weight: bold;">Rata-Rata (Rp)</th>
      `;

      markets.forEach((m) => {
        excelHtml += `<th style="background-color: #047857; color: white; border: 1px solid black; text-align: right; padding: 6px; font-weight: bold;">${m.name}</th>`;
      });

      excelHtml += `
            <th style="background-color: #047857; color: white; border: 1px solid black; text-align: right; padding: 6px; font-weight: bold;">Disparitas (Selisih)</th>
          </tr>
        </thead>
        <tbody>
      `;

      matrixRows.forEach((row, i) => {
        const prices = (Object.values(row.marketPrices) as number[]).filter((p) => p > 0);
        const minVal = prices.length > 0 ? Math.min(...prices) : 0;
        const maxVal = prices.length > 0 ? Math.max(...prices) : 0;
        const disparity = prices.length > 1 ? maxVal - minVal : 0;

        excelHtml += `
          <tr>
            <td align="center" style="border: 1px solid black;">${i + 1}</td>
            <td style="border: 1px solid black; font-weight: bold;">${row.commodityName}</td>
            <td align="center" style="border: 1px solid black;">${row.unit}</td>
            <td align="right" style="border: 1px solid black; font-weight: bold;">${row.avgPrice}</td>
        `;

        markets.forEach((m) => {
          const price = row.marketPrices[m.id];
          excelHtml += `<td align="right" style="border: 1px solid black;">${price ? price : '-'}</td>`;
        });

        excelHtml += `
            <td align="right" style="border: 1px solid black; background-color: #f8fafc; font-weight: bold; color: ${disparity > 0 ? '#b91c1c' : '#000000'};">Rp ${disparity.toLocaleString('id-ID')}</td>
          </tr>
        `;
      });

      excelHtml += `</tbody>`;
    }

    const finalColSpan = reportType === 'summary' ? 10 : markets.length + 4;
    const spacerRow = `<tr><td colspan="${finalColSpan}" style="height: 25px; border: none;"></td></tr>`;
    
    excelHtml += `
        </table>
        
        <!-- Bagian Pengesahan -->
        <table width="100%" style="margin-top: 30px; font-family: Arial, sans-serif; font-size: 11px;">
          ${spacerRow}
          <tr>
            <td colspan="${Math.floor(finalColSpan / 2)}" align="left" style="border: none; font-weight: bold;">
              Penyusun Laporan,<br/>
              Tim Satuan Pelayanan Pemenuhan Gizi
            </td>
            <td colspan="${finalColSpan - Math.floor(finalColSpan / 2)}" align="right" style="border: none; font-weight: bold;">
              Mengetahui,<br/>
              Kepala Dinas Koperasi, UMKM & Perindag
            </td>
          </tr>
          <tr><td colspan="${finalColSpan}" style="height: 50px; border: none;"></td></tr>
          <tr>
            <td colspan="${Math.floor(finalColSpan / 2)}" align="left" style="border: none; font-weight: bold; text-decoration: underline;">
              ${surveyorName}
            </td>
            <td colspan="${finalColSpan - Math.floor(finalColSpan / 2)}" align="right" style="border: none; font-weight: bold; text-decoration: underline;">
              ${kepalaDinasName}
            </td>
          </tr>
          <tr>
            <td colspan="${Math.floor(finalColSpan / 2)}" align="left" style="border: none; color: #555555;">
              Petugas Lapangan Pemantau Harga
            </td>
            <td colspan="${finalColSpan - Math.floor(finalColSpan / 2)}" align="right" style="border: none; color: #555555;">
              NIP. ${kepalaDinasNip}
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([excelHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Laporan_Resmi_Harga_${reportType.toUpperCase()}_Boalemo_${reportMonthName}_${selectedYear}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Open the native print dialog
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 md:p-6 overflow-y-auto">
      {/* Dynamic CSS styles injected only when this modal is open */}
      <style>{`
        @media print {
          /* Hide all page content except the printable area */
          body > * {
            display: none !important;
          }
          #printable-official-report, #printable-official-report * {
            display: block !important;
            visibility: visible !important;
          }
          #printable-official-report {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 1.5cm !important;
            box-shadow: none !important;
            border: none !important;
            background-color: white !important;
            color: black !important;
            font-size: 10pt !important;
          }
          /* Custom table prints nicely on page boundaries */
          table {
            page-break-inside: auto;
          }
          tr {
            page-break-inside: avoid;
            page-break-after: auto;
          }
          thead {
            display: table-header-group;
          }
        }
      `}</style>

      <div className="bg-white rounded-3xl max-w-6xl w-full overflow-hidden shadow-2xl border border-slate-200/80 flex flex-col md:flex-row h-[90vh] max-h-[850px] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Left Column: Form Controls & Config (40% width) */}
        <div className="w-full md:w-[40%] bg-slate-50 border-r border-slate-200/80 p-6 flex flex-col h-full overflow-y-auto">
          <div className="flex items-center justify-between pb-4 border-b border-slate-200 mb-5">
            <div className="flex items-center space-x-2">
              <div className="p-2 bg-emerald-600 text-white rounded-xl shadow-md">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Cetak Laporan Resmi</h4>
                <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">
                  Sekali Klik • Siap Rapat
                </span>
              </div>
            </div>
          </div>

          {/* Form Content */}
          <div className="space-y-4 flex-1">
            {/* Report Type selector */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">
                Jenis Laporan Koordinasi
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setReportType('summary')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    reportType === 'summary'
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-md'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Ringkasan Komoditas
                </button>
                <button
                  type="button"
                  onClick={() => setReportType('matrix')}
                  className={`p-2.5 rounded-xl border text-xs font-semibold transition-all ${
                    reportType === 'matrix'
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-md'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  Matriks Antar-Pasar
                </button>
              </div>
              <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                {reportType === 'summary'
                  ? 'Menampilkan rata-rata kabupaten, perubahan harga delta (%), serta status HET bahan pokok.'
                  : 'Menampilkan rincian harga spesifik di 5 pasar utama serta tingkat disparitas harganya.'}
              </p>
            </div>

            {/* Config Signatures Collapsible */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <button
                type="button"
                onClick={() => setShowConfig(!showConfig)}
                className="w-full flex items-center justify-between text-xs font-bold text-slate-800 focus:outline-none"
              >
                <span className="flex items-center space-x-2">
                  <Settings className="w-4 h-4 text-slate-500" />
                  <span>Pengaturan Lembar Pengesahan</span>
                </span>
                <span className="text-emerald-600 font-bold text-[10px] uppercase">
                  {showConfig ? 'Sembunyikan' : 'Ubah Data'}
                </span>
              </button>

              {(showConfig || true) && (
                <div className="mt-4 space-y-3 pt-3 border-t border-slate-100">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Nama Kepala Dinas
                    </label>
                    <input
                      type="text"
                      value={kepalaDinasName}
                      onChange={(e) => setKepalaDinasName(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 text-slate-800 font-semibold"
                      placeholder="Masukkan nama lengkap & gelar"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      NIP Kepala Dinas
                    </label>
                    <input
                      type="text"
                      value={kepalaDinasNip}
                      onChange={(e) => setKepalaDinasNip(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 text-slate-800 font-semibold"
                      placeholder="Masukkan nomor NIP"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Penyusun Laporan
                    </label>
                    <input
                      type="text"
                      value={surveyorName}
                      onChange={(e) => setSurveyorName(e.target.value)}
                      className="w-full px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-2 focus:ring-emerald-500/20 text-slate-800 font-semibold"
                      placeholder="Masukkan nama tim / penyusun"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Download Buttons Section */}
          <div className="pt-4 border-t border-slate-200 mt-5 space-y-2.5">
            <button
              onClick={handlePrint}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow-lg transition-all"
            >
              <Printer className="w-4 h-4 text-emerald-400" />
              <span>Cetak / Simpan PDF Resmi</span>
            </button>

            <button
              onClick={handleExportExcel}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center space-x-2 shadow-lg transition-all"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Unduh Laporan Excel (.XLS)</span>
            </button>

            <button
              onClick={onClose}
              className="w-full py-2.5 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 rounded-xl text-xs font-semibold transition-all"
            >
              Kembali
            </button>
          </div>
        </div>

        {/* Right Column: High-Fidelity Paper Document Preview (60% width) */}
        <div className="flex-1 bg-slate-200/60 p-6 md:p-8 flex flex-col h-full overflow-y-auto">
          <div className="flex items-center space-x-2 text-xs font-bold text-slate-500 mb-3 uppercase tracking-wider">
            <Eye className="w-4 h-4 text-emerald-600" />
            <span>Pratinjau Kertas Laporan Dinas Resmi (A4)</span>
          </div>

          {/* Paper Container Mockup */}
          <div className="bg-white border border-slate-300 rounded-lg shadow-xl max-w-[21cm] w-full mx-auto p-[1.2cm] text-slate-900 font-serif leading-relaxed overflow-x-auto print-preview" id="printable-official-report">
            {/* Header Kop Surat Dinas Resmi */}
            <div className="flex items-center space-x-4 border-b-[3px] border-double border-slate-900 pb-3 mb-5">
              {/* Emblem Logo Boalemo */}
              <div className="w-14 h-14 border-2 border-slate-900 rounded-full flex items-center justify-center p-1 shrink-0">
                <div className="w-full h-full border border-dashed border-slate-700 rounded-full flex flex-col items-center justify-center text-[6px] font-sans font-bold leading-none">
                  <span>PEMKAB</span>
                  <span className="text-[8px] text-emerald-700 py-0.5">★</span>
                  <span>BOALEMO</span>
                </div>
              </div>

              {/* Text Header */}
              <div className="flex-1 text-center font-sans">
                <h3 className="text-sm font-extrabold tracking-wide uppercase leading-tight text-slate-950">
                  Pemerintah Kabupaten Boalemo
                </h3>
                <h2 className="text-[15px] font-black uppercase leading-tight text-slate-950">
                  Dinas Koperasi, UMKM, Perindustrian dan Perdagangan
                </h2>
                <p className="text-[9px] text-slate-600 leading-normal mt-0.5 font-normal">
                  Jl. Pahlawan No. 12, Kompleks Perkantoran Boalemo • Website: diskumperindag.boalemokab.go.id
                </p>
              </div>
            </div>

            {/* Document Title */}
            <div className="text-center font-sans mb-6">
              <h1 className="text-xs font-extrabold uppercase tracking-wide underline leading-normal text-slate-950">
                {reportType === 'summary'
                  ? 'Laporan Ringkasan Perkembangan Harga Komoditas Bahan Pokok'
                  : 'Laporan Matriks Komparasi Harga Bahan Pokok Antar-Pasar'}
              </h1>
              <p className="text-[10px] font-bold text-slate-700 mt-0.5 uppercase">
                Periode Laporan: Bulan {reportMonthName} {selectedYear}
              </p>
            </div>

            {/* Metadata Ringkas */}
            <div className="font-sans text-[10px] text-slate-700 mb-4 bg-slate-50 border border-slate-200 p-2.5 rounded-lg flex flex-wrap justify-between gap-2">
              <div>
                <span className="font-bold text-slate-500">Tanggal Cetak:</span> {currentDateFormatted}
              </div>
              <div>
                <span className="font-bold text-slate-500">Penyusun:</span> {surveyorName}
              </div>
              <div>
                <span className="font-bold text-slate-500">Klasifikasi:</span> Publik Resmi
              </div>
            </div>

            {/* Report Table Rendering */}
            {reportType === 'summary' ? (
              <table className="w-full border-collapse border border-slate-900 font-sans text-[9px] leading-tight mb-6">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-900 px-1.5 py-2 text-center font-bold w-6">No</th>
                    <th className="border border-slate-900 px-2 py-2 text-left font-bold">Nama Komoditas</th>
                    <th className="border border-slate-900 px-1.5 py-2 text-center font-bold">Kategori</th>
                    <th className="border border-slate-900 px-1.5 py-2 text-center font-bold">Satuan</th>
                    <th className="border border-slate-900 px-2 py-2 text-right font-bold">Rata-Rata (Rp)</th>
                    <th className="border border-slate-900 px-2 py-2 text-right font-bold">Sebelumnya (Rp)</th>
                    <th className="border border-slate-900 px-1.5 py-2 text-right font-bold">Ubah (%)</th>
                    <th className="border border-slate-900 px-2 py-2 text-center font-bold">Status HET</th>
                    <th className="border border-slate-900 px-2 py-2 text-left font-bold">Pasar Terendah</th>
                    <th className="border border-slate-900 px-2 py-2 text-left font-bold">Pasar Tertinggi</th>
                  </tr>
                </thead>
                <tbody>
                  {summaries.map((s, index) => {
                    const isUp = s.changePercent > 0;
                    const isDown = s.changePercent < 0;
                    return (
                      <tr key={s.commodityId} className="hover:bg-slate-50">
                        <td className="border border-slate-900 px-1 py-1.5 text-center">{index + 1}</td>
                        <td className="border border-slate-900 px-2 py-1.5 font-bold text-slate-900">{s.commodityName}</td>
                        <td className="border border-slate-900 px-1 py-1.5 text-center text-[8px] text-slate-600">{s.category}</td>
                        <td className="border border-slate-900 px-1 py-1.5 text-center">{s.unit}</td>
                        <td className="border border-slate-900 px-2 py-1.5 text-right font-bold text-slate-950">
                          Rp {s.avgPrice.toLocaleString('id-ID')}
                        </td>
                        <td className="border border-slate-900 px-2 py-1.5 text-right text-slate-600">
                          Rp {(s.prevAvgPrice || 0).toLocaleString('id-ID')}
                        </td>
                        <td className={`border border-slate-900 px-1.5 py-1.5 text-right font-bold ${
                          isUp ? 'text-rose-600' : isDown ? 'text-emerald-600' : 'text-slate-500'
                        }`}>
                          {isUp ? '▲ +' : isDown ? '▼ ' : ''}
                          {s.changePercent.toFixed(1)}%
                        </td>
                        <td className="border border-slate-900 px-1.5 py-1.5 text-center font-bold">
                          <span className={`px-1 py-0.5 rounded text-[8px] ${
                            s.alertLevel === 'NORMAL'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : s.alertLevel === 'WASPADA'
                              ? 'bg-amber-50 text-amber-800 border border-amber-200'
                              : 'bg-rose-50 text-rose-800 border border-rose-200'
                          }`}>
                            {s.alertLevel === 'NORMAL' ? 'Sesuai' : s.alertLevel === 'WASPADA' ? 'Waspada' : 'Melebihi'}
                          </span>
                        </td>
                        <td className="border border-slate-900 px-2 py-1.5 text-[8px] text-slate-600">
                          {s.lowestMarketName} <span className="font-bold text-slate-900">(Rp {s.lowestPrice.toLocaleString('id-ID')})</span>
                        </td>
                        <td className="border border-slate-900 px-2 py-1.5 text-[8px] text-slate-600">
                          {s.highestMarketName} <span className="font-bold text-slate-900">(Rp {s.highestPrice.toLocaleString('id-ID')})</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <table className="w-full border-collapse border border-slate-900 font-sans text-[9px] leading-tight mb-6">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-900 px-1.5 py-2 text-center font-bold w-6">No</th>
                    <th className="border border-slate-900 px-2 py-2 text-left font-bold">Nama Komoditas</th>
                    <th className="border border-slate-900 px-1.5 py-2 text-center font-bold">Satuan</th>
                    <th className="border border-slate-900 px-2 py-2 text-right font-bold">Rata-Rata (Rp)</th>
                    {markets.map((m) => (
                      <th key={m.id} className="border border-slate-900 px-1.5 py-2 text-right font-bold">{m.name}</th>
                    ))}
                    <th className="border border-slate-900 px-2 py-2 text-right font-bold">Disparitas Selisih</th>
                  </tr>
                </thead>
                <tbody>
                  {matrixRows.map((row, index) => {
                    const prices = (Object.values(row.marketPrices) as number[]).filter((p) => p > 0);
                    const minVal = prices.length > 0 ? Math.min(...prices) : 0;
                    const maxVal = prices.length > 0 ? Math.max(...prices) : 0;
                    const disparity = prices.length > 1 ? maxVal - minVal : 0;
                    return (
                      <tr key={row.commodityId} className="hover:bg-slate-50">
                        <td className="border border-slate-900 px-1 py-1.5 text-center">{index + 1}</td>
                        <td className="border border-slate-900 px-2 py-1.5 font-bold text-slate-900">{row.commodityName}</td>
                        <td className="border border-slate-900 px-1.5 py-1.5 text-center">{row.unit}</td>
                        <td className="border border-slate-900 px-2 py-1.5 text-right font-extrabold text-emerald-700">
                          Rp {row.avgPrice.toLocaleString('id-ID')}
                        </td>
                        {markets.map((m) => {
                          const price = row.marketPrices[m.id];
                          return (
                            <td key={m.id} className="border border-slate-900 px-1.5 py-1.5 text-right text-slate-800">
                              {price ? `Rp ${price.toLocaleString('id-ID')}` : '-'}
                            </td>
                          );
                        })}
                        <td className={`border border-slate-900 px-2 py-1.5 text-right font-bold ${
                          disparity > 0 ? 'text-rose-600 bg-rose-50/50' : 'text-slate-500'
                        }`}>
                          Rp {disparity.toLocaleString('id-ID')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {/* Penutup & Tanda Tangan */}
            <div className="flex justify-between items-start font-sans text-[10px] mt-8 text-slate-900 leading-normal">
              <div className="w-[45%] text-left">
                <span className="block font-bold mb-10">
                  Penyusun Laporan, <br />
                  <span className="text-[9px] font-normal text-slate-600">Tim Pelaksana Lapangan</span>
                </span>
                <span className="block font-bold underline text-slate-950 mt-1">{surveyorName}</span>
                <span className="block text-[9px] text-slate-500 font-medium">Petugas Pemantau Satgas Pangan</span>
              </div>

              <div className="w-[45%] text-right">
                <span className="block font-bold mb-10">
                  Mengetahui, <br />
                  <span className="text-[9px] font-normal text-slate-600">Kepala Dinas Koperasi, UMKM & Perindag</span>
                </span>
                <span className="block font-bold underline text-slate-950 mt-1">{kepalaDinasName}</span>
                <span className="block text-[9px] text-slate-500 font-medium">NIP. {kepalaDinasNip}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
