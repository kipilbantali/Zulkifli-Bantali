import React, { useState, useEffect } from 'react';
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
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'matrix' | 'trends' | 'surveyor' | 'ai' | 'sql'>('dashboard');
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);

  // Data state
  const [markets, setMarkets] = useState<Market[]>([]);
  const [commodities, setCommodities] = useState<Commodity[]>([]);
  const [surveys, setSurveys] = useState<PriceSurvey[]>([]);
  const [summaries, setSummaries] = useState<CommodityPriceSummary[]>([]);
  const [matrixRows, setMatrixRows] = useState<MatrixRow[]>([]);
  const [trendData, setTrendData] = useState<TrendDataPoint[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<AiAnalysisResult | null>(null);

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

  const handleLoginSuccess = (user: UserProfile) => {
    setCurrentUser(user);
    localStorage.setItem('pantau_harga_user', JSON.stringify(user));
    setShowAuthModal(false);
    setWelcomeToast(`Selamat datang, ${user.name}! Sesi Anda sebagai ${user.role} aktif.`);
    setTimeout(() => {
      setWelcomeToast(null);
    }, 4500);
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
  const fetchAllData = async () => {
    try {
      const [resMarkets, resCommodities, resSurveys, resSummary, resMatrix, resTrends] = await Promise.all([
        fetch('/api/markets').then((r) => r.json()),
        fetch('/api/commodities').then((r) => r.json()),
        fetch('/api/surveys').then((r) => r.json()),
        fetch('/api/prices/summary').then((r) => r.json()),
        fetch('/api/prices/matrix').then((r) => r.json()),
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

  useEffect(() => {
    checkCurrentSession();
    fetchAllData();

    // Subscribe to SSE real-time event stream
    const eventSource = new EventSource('/api/stream');
    eventSource.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'NEW_SURVEY') {
          const { survey, summaries: newSummaries, matrix: newMatrix } = payload.data;

          setSurveys((prev) => [survey, ...prev.filter((s) => !(s.marketId === survey.marketId && s.commodityId === survey.commodityId))]);
          if (newSummaries) setSummaries(newSummaries);
          if (newMatrix) setMatrixRows(newMatrix);

          setLastUpdatedCommodityId(survey.commodityId);
          setRealtimeToast(`Update Baru: ${survey.commodityName} di ${survey.marketName} → Rp ${survey.price.toLocaleString('id-ID')}`);

          setTimeout(() => setRealtimeToast(null), 4000);
          setTimeout(() => setLastUpdatedCommodityId(undefined), 3000);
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
  }) => {
    const res = await fetch('/api/surveys', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(currentUser ? { 'x-user-id': currentUser.id, 'x-user-email': currentUser.email } : {}),
      },
      body: JSON.stringify({
        ...surveyInput,
        surveyorEmail: currentUser?.email || surveyInput.surveyorEmail,
        surveyorName: currentUser?.name || surveyInput.surveyorName,
        userId: currentUser?.id,
      }),
    });
    const result = await res.json();
    if (!result.success) {
      throw new Error(result.error || 'Gagal menyimpan data');
    }
    await fetchAllData();
  };

  // Run Gemini AI Analysis
  const handleRunAiAnalysis = async () => {
    const res = await fetch('/api/ai/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    const result = await res.json();
    if (result.success) {
      setAiAnalysis(result.data);
    } else {
      alert('Gagal menjalankan AI Analysis: ' + result.error);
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
    setCurrentUser(null);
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
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm mb-6 gap-3">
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
      <footer className="bg-slate-900 text-slate-400 border-t border-slate-800 text-xs py-6 mt-12">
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
    </div>
  );
}

