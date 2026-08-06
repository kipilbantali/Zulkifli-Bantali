import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Market,
  Commodity,
  PriceSurvey,
  CommodityPriceSummary,
  MatrixRow,
  TrendDataPoint,
  AiAnalysisResult,
  UserProfile,
} from './types';
import { Navbar } from './components/Navbar';
import { MetricsCards } from './components/MetricsCards';
import { PriceTable } from './components/PriceTable';
import { PriceMatrix } from './components/PriceMatrix';
import { PriceCharts } from './components/PriceCharts';
import { SurveyorPortal } from './components/SurveyorPortal';
import { AiAnalysisModal } from './components/AiAnalysisModal';
import { SqlSchemaViewer } from './components/SqlSchemaViewer';
import { ExportModal } from './components/ExportModal';
import { AuthModal } from './components/AuthModal';
import { UserManagementModal } from './components/UserManagementModal';
import { MarketManagementModal } from './components/MarketManagementModal';
import { CommodityManagementModal } from './components/CommodityManagementModal';
import { ProfileModal } from './components/ProfileModal';
import { AuditLogViewer } from './components/AuditLogViewer';
import { ApprovalQueue } from './components/ApprovalQueue';
import { MySurveys } from './components/MySurveys';
import { isOnline, addToQueue, getQueue, removeFromQueue } from './lib/offlineQueue';
import {
  Radio,
  Play,
  Sparkles,
  RefreshCw,
  PlusCircle,
  Clock,
  TrendingUp,
  AlertCircle,
  FileText,
  CheckCircle2,
  Tag,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'matrix' | 'trends' | 'surveyor' | 'ai' | 'sql' | 'approval' | 'my-surveys' | 'audit-logs'>('dashboard');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  // Data state
  const [markets, setMarkets] = useState<Market[]>([]);
  const [commodities, setCommodities] = useState<Commodity[]>([]);
  const [surveys, setSurveys] = useState<PriceSurvey[]>([]);
  const [summaries, setSummaries] = useState<CommodityPriceSummary[]>([]);
  const [matrixRows, setMatrixRows] = useState<MatrixRow[]>([]);
  const [trendData, setTrendData] = useState<TrendDataPoint[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<AiAnalysisResult | null>(null);

  // Month & Year Filter
  const [selectedMonth, setSelectedMonth] = useState<string>('07');
  const [selectedYear, setSelectedYear] = useState<string>('2026');

  const selectedMonthRef = useRef('07');
  const selectedYearRef = useRef('2026');

  useEffect(() => {
    selectedMonthRef.current = selectedMonth;
  }, [selectedMonth]);

  useEffect(() => {
    selectedYearRef.current = selectedYear;
  }, [selectedYear]);

  // Modals state
  const [showSurveyModal, setShowSurveyModal] = useState<boolean>(false);
  const [surveyModalCommodityId, setSurveyModalCommodityId] = useState<string | undefined>(undefined);
  const [surveyModalMarketId, setSurveyModalMarketId] = useState<string | undefined>(undefined);
  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showUserManagementModal, setShowUserManagementModal] = useState<boolean>(false);
  const [showMarketModal, setShowMarketModal] = useState<boolean>(false);
  const [showCommodityModal, setShowCommodityModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showAuditLogModal, setShowAuditLogModal] = useState<boolean>(false);

  // Realtime notification toast
  const [lastUpdatedCommodityId, setLastUpdatedCommodityId] = useState<string | undefined>(undefined);
  const [realtimeToast, setRealtimeToast] = useState<string | null>(null);
  const [welcomeToast, setWelcomeToast] = useState<string | null>(null);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [offlineQueueCount, setOfflineQueueCount] = useState<number>(0);
  const [isBrowserOnline, setIsBrowserOnline] = useState<boolean>(isOnline());

  const handleLoginSuccess = (user: UserProfile) => {
    localStorage.setItem('pantau_harga_user', JSON.stringify(user));
    // Refresh web and return to dashboard
    window.location.href = '/';
  };

  // Check current session on startup from device local storage
  const checkCurrentSession = async () => {
    try {
      const storedUserRaw = localStorage.getItem('pantau_harga_user');
      if (storedUserRaw) {
        const storedUser = JSON.parse(storedUserRaw);
        if (storedUser && storedUser.id) {
          const res = await fetch(`/api/auth/me?userId=${encodeURIComponent(storedUser.id)}`, {
            headers: {
              'x-user-id': storedUser.id,
              'x-user-email': storedUser.email || '',
            },
          });
          const result = await res.json();
          if (result.success && result.data && result.data.isAuthorized) {
            setCurrentUser(result.data);
            localStorage.setItem('pantau_harga_user', JSON.stringify(result.data));
            return;
          }
        }
      }
    } catch (e) {
      console.error('Failed to check auth session:', e);
    }
    // If no valid session stored or user permission was revoked
    localStorage.removeItem('pantau_harga_user');
    setCurrentUser(null);
  };

  // Fetch initial data
  const fetchAllData = async (m = selectedMonthRef.current, y = selectedYearRef.current) => {
    try {
      const [resMarkets, resCommodities, resSurveys, resSummary, resMatrix, resTrends] = await Promise.all([
        fetch('/api/markets').then((r) => r.json()),
        fetch('/api/commodities').then((r) => r.json()),
        fetch('/api/surveys').then((r) => r.json()),
        fetch(`/api/prices/summary?month=${m}&year=${y}`).then((r) => r.json()),
        fetch(`/api/prices/matrix?month=${m}&year=${y}`).then((r) => r.json()),
        fetch('/api/prices/trends').then((r) => r.json()),
      ]);

      if (resMarkets.success) setMarkets(resMarkets.data);
      if (resCommodities.success) setCommodities(resCommodities.data);
      if (resSurveys.success) setSurveys(resSurveys.data);
      if (resSummary.success) setSummaries(resSummary.data);
      if (resMatrix.success) setMatrixRows(resMatrix.data);
      if (resTrends.success) setTrendData(resTrends.data);
    } catch (e) {
      console.error('Failed to load initial price data:', e);
    }
  };

  // Sync offline queue items to server
  const syncOfflineQueue = async () => {
    if (!isOnline()) {
      setIsBrowserOnline(false);
      return;
    }
    setIsBrowserOnline(true);
    try {
      const queue = await getQueue();
      setOfflineQueueCount(queue.length);
      if (queue.length === 0) return;

      console.log(`[Offline Sync] Found ${queue.length} items in offline queue. Synchronizing...`);

      for (const item of queue) {
        try {
          const res = await fetch('/api/surveys', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(currentUser ? { 'x-user-id': currentUser.id, 'x-user-email': currentUser.email } : {}),
            },
            body: JSON.stringify({
              marketId: item.marketId,
              commodityId: item.commodityId,
              price: item.price,
              surveyorName: item.surveyorName,
              surveyorEmail: item.surveyorEmail,
              photoUrl: item.photoUrl,
              stockStatus: item.stockStatus,
              notes: item.notes,
              surveyDate: item.surveyDate,
              userId: currentUser?.id,
            }),
          });
          const result = await res.json();
          if (result.success) {
            await removeFromQueue(item.id);
            console.log(`[Offline Sync] Synced item ${item.id} successfully.`);
          }
        } catch (err) {
          console.error(`[Offline Sync] Failed to sync item ${item.id}:`, err);
        }
      }

      const updatedQueue = await getQueue();
      setOfflineQueueCount(updatedQueue.length);
      if (updatedQueue.length === 0) {
        setSuccessToast('Semua antrean hasil survei offline berhasil disinkronkan ke server!');
        setTimeout(() => setSuccessToast(null), 5000);
      }
      fetchAllData();
    } catch (err) {
      console.error('[Offline Sync] Error running sync routine:', err);
    }
  };

  useEffect(() => {
    fetchAllData(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear]);

  useEffect(() => {
    // Initial queue count check
    getQueue().then((q) => setOfflineQueueCount(q.length)).catch(() => {});

    const handleOnline = () => {
      setIsBrowserOnline(true);
      syncOfflineQueue();
    };

    const handleOffline = () => {
      setIsBrowserOnline(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Run sync periodic check every 25 seconds
    const interval = setInterval(() => {
      syncOfflineQueue();
    }, 25000);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearInterval(interval);
    };
  }, [currentUser]);

  useEffect(() => {
    checkCurrentSession();

    // Subscribe to SSE real-time event stream
    const eventSource = new EventSource('/api/stream');
    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'NEW_SURVEY') {
          const { survey } = payload.data;

          setSurveys((prev) => [survey, ...prev.filter((s) => !(s.marketId === survey.marketId && s.commodityId === survey.commodityId))]);
          setLastUpdatedCommodityId(survey.commodityId);
          setRealtimeToast(`Update Baru: ${survey.commodityName} di ${survey.marketName} → Rp ${survey.price.toLocaleString('id-ID')}`);

          setTimeout(() => setRealtimeToast(null), 4000);
          setTimeout(() => setLastUpdatedCommodityId(undefined), 3000);
          fetchAllData();
        } else if (payload.type === 'PENDING_SURVEY_ADDED') {
          const { survey } = payload.data;
          setSurveys((prev) => [survey, ...prev.filter((s) => s.id !== survey.id)]);
          fetchAllData();
        } else if (payload.type === 'SURVEY_APPROVED') {
          const { survey } = payload.data;

          setSurveys((prev) => [survey, ...prev.filter((s) => s.id !== survey.id)]);
          setLastUpdatedCommodityId(survey.commodityId);
          setRealtimeToast(`ACC Disetujui: ${survey.commodityName} di ${survey.marketName} → Rp ${survey.price.toLocaleString('id-ID')} dipublikasikan!`);

          setTimeout(() => setRealtimeToast(null), 4500);
          setTimeout(() => setLastUpdatedCommodityId(undefined), 3000);
          fetchAllData();
        }
      } catch (err) {
        console.error('SSE Error parsing data:', err);
      }
    };

    return () => {
      eventSource.close();
    };
  }, []);

  // Submit survey handler
  const handleSurveySubmit = async (surveyInput: {
    marketId: string;
    commodityId: string;
    price: number;
    surveyorName: string;
    surveyorEmail?: string;
    photoUrl?: string;
    stockStatus: 'Melimpah' | 'Cukup' | 'Terbatas' | 'Langka';
    notes?: string;
    surveyDate?: string;
  }) => {
    const fallbackSurveyDate = surveyInput.surveyDate || new Date().toISOString().split('T')[0];
    const fullInput = {
      ...surveyInput,
      surveyDate: fallbackSurveyDate,
      surveyorEmail: currentUser?.email || surveyInput.surveyorEmail || '',
      surveyorName: currentUser?.name || surveyInput.surveyorName || 'Petugas Lapangan',
    };

    if (!isOnline()) {
      console.log('App is offline, saving survey to IndexedDB queue.');
      await addToQueue(fullInput);
      const queue = await getQueue();
      setOfflineQueueCount(queue.length);
      return { success: true, offline: true };
    }

    try {
      const res = await fetch('/api/surveys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(currentUser ? { 'x-user-id': currentUser.id, 'x-user-email': currentUser.email } : {}),
        },
        body: JSON.stringify({
          ...fullInput,
          userId: currentUser?.id,
        }),
      });
      const result = await res.json();
      if (!result.success) {
        throw new Error(result.error || 'Gagal menyimpan data');
      }
      await fetchAllData();
      return { success: true, offline: false };
    } catch (err) {
      console.warn('Network request failed, queueing survey offline:', err);
      await addToQueue(fullInput);
      const queue = await getQueue();
      setOfflineQueueCount(queue.length);
      return { success: true, offline: true };
    }
  };

  // Run Gemini AI Analysis
  const handleRunAiAnalysis = async () => {
    const res = await fetch('/api/ai/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ month: selectedMonth, year: selectedYear }),
    });
    const result = await res.json();
    if (result.success) {
      setAiAnalysis(result.data);
    } else {
      setErrorToast('Gagal menjalankan AI Analysis: ' + result.error);
      setTimeout(() => setErrorToast(null), 5000);
    }
  };

  // Logout handler
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: currentUser ? { 'x-user-id': currentUser.id } : {},
      });
    } catch (e) {
      console.error('Logout error:', e);
    }
    localStorage.removeItem('pantau_harga_user');
    // Refresh web and return to dashboard
    window.location.href = '/';
  };

  // Trigger simulated live survey broadcast
  const handleSimulateLiveUpdate = async () => {
    if (markets.length === 0 || commodities.length === 0) return;
    const randomMarket = markets[Math.floor(Math.random() * markets.length)];
    const randomCommodity = commodities[Math.floor(Math.random() * commodities.length)];
    // Random price change +/- 5%
    const factor = 1 + (Math.random() * 0.1 - 0.05);
    const newPrice = Math.round((randomCommodity.basePrice * factor) / 100) * 100;

    // Use current user email or default admin 1
    const emailToUse = currentUser?.email || 'admin1@pantauharga.go.id';

    await handleSurveySubmit({
      marketId: randomMarket.id,
      commodityId: randomCommodity.id,
      price: newPrice,
      surveyorName: currentUser ? `${currentUser.name} (${currentUser.role})` : 'Admin 1 (Simulasi Automatic)',
      surveyorEmail: emailToUse,
      stockStatus: 'Cukup',
      notes: 'Laporan otomatis dari simulasi siaran lapangan',
    });
  };

  const isAdmin = currentUser && (currentUser.role === 'ADMIN_1' || currentUser.role === 'ADMIN_2');

  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans flex flex-col">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenExport={() => setShowExportModal(true)}
        onOpenSurveyModal={() => {
          setSurveyModalCommodityId(undefined);
          setSurveyModalMarketId(undefined);
          setShowSurveyModal(true);
        }}
        onOpenAuthModal={() => setShowAuthModal(true)}
        onOpenUserManagementModal={() => setShowUserManagementModal(true)}
        onOpenMarketModal={() => setShowMarketModal(true)}
        onOpenCommodityModal={() => setShowCommodityModal(true)}
        onOpenProfileModal={() => setShowProfileModal(true)}
        onOpenAuditLogModal={() => setShowAuditLogModal(true)}
        onLogout={handleLogout}
        unreadAlertCount={summaries.filter((s) => s.alertLevel !== 'NORMAL').length}
      />

      {/* Realtime Toast Banner */}
      {realtimeToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-500/60 flex items-center space-x-3 animate-bounce">
          <Radio className="w-5 h-5 text-emerald-400 animate-pulse shrink-0" />
          <div>
            <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider block">
              Siaran Lapangan Real-Time
            </span>
            <span className="text-xs font-semibold">{realtimeToast}</span>
          </div>
        </div>
      )}

      {/* Login Welcome Toast Banner */}
      <AnimatePresence>
        {welcomeToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed top-20 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-500/80 flex items-center space-x-3"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider block">
                Otorisasi Berhasil
              </span>
              <span className="text-xs font-semibold">{welcomeToast}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Toast Banner */}
      <AnimatePresence>
        {errorToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed top-32 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-rose-500/80 flex items-center space-x-3"
          >
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <div>
              <span className="text-[10px] text-rose-300 font-bold uppercase tracking-wider block">
                Terjadi Masalah
              </span>
              <span className="text-xs font-semibold">{errorToast}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success Toast Banner */}
      <AnimatePresence>
        {successToast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            className="fixed top-32 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-emerald-500/80 flex items-center space-x-3"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>
              <span className="text-[10px] text-emerald-300 font-bold uppercase tracking-wider block">
                Berhasil
              </span>
              <span className="text-xs font-semibold">{successToast}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offline Mode Indicator & Sync Status */}
      {(!isBrowserOnline || offlineQueueCount > 0) && (
        <div className="fixed bottom-24 md:bottom-5 left-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-amber-500/80 flex items-center space-x-3">
          <Clock className="w-5 h-5 text-amber-400 animate-pulse shrink-0" />
          <div>
            <div className="flex items-center space-x-1.5">
              <span className={`w-2 h-2 rounded-full ${isBrowserOnline ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
              <span className="text-[10px] text-amber-300 font-bold uppercase tracking-wider block">
                {isBrowserOnline ? 'Koneksi Online' : 'Koneksi Terputus (Offline)'}
              </span>
            </div>
            <span className="text-xs font-semibold block text-slate-200">
              {offlineQueueCount > 0 
                ? `${offlineQueueCount} data survei di antrean lokal (menunggu sinkronisasi otomatis)` 
                : 'Mode offline aktif. Input survei Anda akan disimpan lokal.'}
            </span>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeTab}-${currentUser?.id || 'guest'}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Quick Live Bar & Controls */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm mb-6 gap-3">
              <div className="flex items-center space-x-3">
                <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Pusat Informasi & Pemantauan Harga Bahan Pokok (HET & HAP)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Data diperbarui secara terpadu oleh Petugas Lapangan di 5 Pasar Utama
                  </p>
                </div>
              </div>

              {(activeTab === 'dashboard' || activeTab === 'matrix') && (
                <div className="flex flex-wrap items-center gap-2 border-t md:border-t-0 pt-3 md:pt-0 border-slate-100">
                  <span className="text-xs font-bold text-slate-700 whitespace-nowrap">Filter Periode:</span>
                  <select
                    value={selectedMonth}
                    onChange={(e) => setSelectedMonth(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-700 font-bold"
                  >
                    <option value="01">Januari</option>
                    <option value="02">Februari</option>
                    <option value="03">Maret</option>
                    <option value="04">April</option>
                    <option value="05">Mei</option>
                    <option value="06">Juni</option>
                    <option value="07">Juli</option>
                    <option value="08">Agustus</option>
                    <option value="09">September</option>
                    <option value="10">Oktober</option>
                    <option value="11">November</option>
                    <option value="12">Desember</option>
                  </select>
                  <select
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 text-slate-700 font-bold"
                  >
                    <option value="2024">2024</option>
                    <option value="2025">2025</option>
                    <option value="2026">2026</option>
                    <option value="2027">2027</option>
                  </select>
                </div>
              )}
            </div>

            {/* Tab 1: Main Dashboard */}
            {activeTab === 'dashboard' && (
              <div>
                <MetricsCards
                  totalMarkets={markets.length}
                  summaries={summaries}
                  onSelectSpike={() => setActiveTab('trends')}
                  onSelectDrop={() => setActiveTab('trends')}
                />

                <PriceTable
                  summaries={summaries}
                  markets={markets}
                  surveys={surveys}
                  onOpenSurveyModal={(cmdId, mktId) => {
                    setSurveyModalCommodityId(cmdId);
                    setSurveyModalMarketId(mktId);
                    setShowSurveyModal(true);
                  }}
                  lastUpdatedId={lastUpdatedCommodityId}
                  currentUser={currentUser}
                  selectedMonth={selectedMonth}
                  selectedYear={selectedYear}
                />
              </div>
            )}

            {/* Tab 2: Cross-Market Matrix */}
            {activeTab === 'matrix' && (
              <PriceMatrix
                matrixRows={matrixRows}
                markets={markets}
                onOpenSurveyModal={(cmdId, mktId) => {
                  setSurveyModalCommodityId(cmdId);
                  setSurveyModalMarketId(mktId);
                  setShowSurveyModal(true);
                }}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
              />
            )}

            {/* Tab 3: Price Charts & Trends */}
            {activeTab === 'trends' && <PriceCharts trendData={trendData} summaries={summaries} />}

            {/* Tab 4: Surveyor Mobile Portal */}
            {activeTab === 'surveyor' && (
              <SurveyorPortal
                markets={markets}
                commodities={commodities}
                currentUser={currentUser}
                initialCommodityId={surveyModalCommodityId}
                initialMarketId={surveyModalMarketId}
                onSubmitSurvey={handleSurveySubmit}
                onOpenAuthModal={() => setShowAuthModal(true)}
              />
            )}

            {/* Tab 5: Gemini AI Analysis */}
            {activeTab === 'ai' && (
              <AiAnalysisModal analysis={aiAnalysis} onRefreshAi={handleRunAiAnalysis} />
            )}

            {/* Tab 6: Supabase SQL Script */}
            {activeTab === 'sql' && <SqlSchemaViewer />}

            {/* Tab 7: Approval Queue */}
            {activeTab === 'approval' && (
              <ApprovalQueue
                surveys={surveys}
                markets={markets}
                commodities={commodities}
                currentUser={currentUser}
                onRefreshData={fetchAllData}
              />
            )}

            {/* Tab 8: My Surveys History */}
            {activeTab === 'my-surveys' && (
              <MySurveys
                surveys={surveys}
                currentUser={currentUser}
                markets={markets}
                commodities={commodities}
              />
            )}

            {/* Tab 9: Audit Logs Activity */}
            {activeTab === 'audit-logs' && (
              <AuditLogViewer isEmbedded={true} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Auth Modal with AnimatePresence */}
      <AnimatePresence>
        {showAuthModal && (
          <AuthModal
            onLoginSuccess={handleLoginSuccess}
            onClose={() => setShowAuthModal(false)}
          />
        )}
      </AnimatePresence>

      {/* Admin User Management Modal */}
      {showUserManagementModal && currentUser && (
        <UserManagementModal
          currentUser={currentUser}
          onClose={() => setShowUserManagementModal(false)}
        />
      )}

      {/* Admin Target Market Management Modal */}
      {showMarketModal && (
        <MarketManagementModal
          markets={markets}
          currentUser={currentUser || {
            id: 'usr-admin1-master',
            email: 'admin1@pantauharga.go.id',
            name: 'Budi Santoso',
            role: 'ADMIN_1',
            isAuthorized: true,
            createdAt: new Date().toISOString(),
          }}
          onRefreshMarkets={fetchAllData}
          onClose={() => setShowMarketModal(false)}
        />
      )}

      {/* User / Petugas Food Commodity Input Modal */}
      {showCommodityModal && (
        <CommodityManagementModal
          commodities={commodities}
          currentUser={currentUser}
          onRefreshCommodities={fetchAllData}
          onClose={() => setShowCommodityModal(false)}
          onOpenAuthModal={() => {
            setShowCommodityModal(false);
            setShowAuthModal(true);
          }}
        />
      )}

      {/* Survey Modal popup if triggered from buttons */}
      {showSurveyModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="w-full max-w-2xl my-8">
            <SurveyorPortal
              markets={markets}
              commodities={commodities}
              currentUser={currentUser}
              initialCommodityId={surveyModalCommodityId}
              initialMarketId={surveyModalMarketId}
              onSubmitSurvey={handleSurveySubmit}
              onOpenAuthModal={() => {
                setShowSurveyModal(false);
                setShowAuthModal(true);
              }}
              onClose={() => setShowSurveyModal(false)}
            />
          </div>
        </div>
      )}

      {/* Export Report Modal */}
      {showExportModal && (
        <ExportModal
          summaries={summaries}
          surveys={surveys}
          markets={markets}
          matrixRows={matrixRows}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          onClose={() => setShowExportModal(false)}
        />
      )}

      {/* User Profile Modal */}
      {showProfileModal && currentUser && (
        <ProfileModal
          currentUser={currentUser}
          onClose={() => setShowProfileModal(false)}
          onUpdateUser={(updatedUser) => {
            setCurrentUser(updatedUser);
          }}
        />
      )}

      {/* Admin Audit Activity Log Modal */}
      {showAuditLogModal && (
        <AuditLogViewer
          onClose={() => setShowAuditLogModal(false)}
        />
      )}

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-xs py-6 mt-12 pb-24 md:pb-6">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-2">
          <div className="flex items-center justify-center space-x-2 text-white font-bold text-sm">
            <span>PantauHarga Kabupaten</span>
            <span className="text-emerald-400">•</span>
            <span className="text-slate-400 text-xs font-normal">Sistem Pemantauan Harga Bahan Pokok</span>
          </div>
          <p className="text-slate-500">
            Dikelola secara terpadu oleh Tim Satuan Pelayanan Pemenuhan Gizi Kabupaten Boalemo.
          </p>
        </div>
      </footer>

      {/* Mobile Floating Action Buttons (FABs) */}
      <div className="fixed bottom-6 right-4 z-40 md:hidden flex flex-col space-y-3 items-end">
        {/* + Komoditas Floating Button */}
        <button
          onClick={() => setShowCommodityModal(true)}
          className="flex items-center space-x-2 px-3 py-2 rounded-full bg-teal-950/90 text-teal-300 border border-teal-700/80 shadow-lg shadow-teal-900/40 hover:scale-105 active:scale-95 transition-all"
        >
          <span className="text-[11px] font-bold">+ Komoditas</span>
          <div className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center shrink-0">
            <Tag className="w-3.5 h-3.5" />
          </div>
        </button>

        {/* + Input Survei Floating Button */}
        {!isAdmin && (
          <button
            onClick={() => {
              setSurveyModalCommodityId(undefined);
              setSurveyModalMarketId(undefined);
              setShowSurveyModal(true);
            }}
            className="flex items-center space-x-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-xl shadow-emerald-900/50 hover:scale-105 active:scale-95 transition-all border border-emerald-500/30"
          >
            <span className="text-xs font-extrabold">+ Input Survei</span>
            <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0 animate-pulse">
              <PlusCircle className="w-4 h-4" />
            </div>
          </button>
        )}
      </div>
    </div>
  );
}

