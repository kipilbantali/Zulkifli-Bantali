import React from 'react';
import {
  TrendingUp,
  LayoutDashboard,
  Grid,
  LineChart,
  PlusCircle,
  Sparkles,
  Download,
  Radio,
  LogIn,
  LogOut,
  Users,
  Store,
  Tag,
  MapPin,
  Package,
  FileText,
  User,
} from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  activeTab: 'dashboard' | 'matrix' | 'trends' | 'surveyor' | 'ai' | 'sql';
  setActiveTab: (tab: 'dashboard' | 'matrix' | 'trends' | 'surveyor' | 'ai' | 'sql') => void;
  currentUser: UserProfile | null;
  onOpenExport: () => void;
  onOpenSurveyModal: () => void;
  onOpenAuthModal: () => void;
  onOpenUserManagementModal: () => void;
  onOpenMarketModal: () => void;
  onOpenCommodityModal: () => void;
  onOpenProfileModal: () => void;
  onOpenAuditLogModal: () => void;
  onLogout: () => void;
  unreadAlertCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenExport,
  onOpenSurveyModal,
  onOpenAuthModal,
  onOpenUserManagementModal,
  onOpenMarketModal,
  onOpenCommodityModal,
  onOpenProfileModal,
  onOpenAuditLogModal,
  onLogout,
  unreadAlertCount,
}) => {
  const isAdmin = currentUser && (currentUser.role === 'ADMIN_1' || currentUser.role === 'ADMIN_2');

  return (
    <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-xl">
      {/* Top Banner Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="p-2.5 bg-gradient-to-tr from-emerald-600 to-teal-500 rounded-xl shadow-lg shadow-emerald-900/40 text-white flex items-center justify-center">
              <TrendingUp className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold tracking-tight text-white">PantauHarga</span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold tracking-wider text-emerald-300 bg-emerald-950/80 border border-emerald-700/60 rounded-full uppercase">
                  Kab. Boalemo
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden md:block">
                Sistem Pemantauan & Input Hasil Survei Pasar Real-Time
              </p>
            </div>
          </div>

          {/* Center: Live Sync Status */}
          <div className="hidden lg:flex items-center space-x-2 px-3 py-1.5 bg-slate-800/80 border border-slate-700/60 rounded-full">
            <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-xs font-semibold text-emerald-300">Live Sync Active</span>
            <span className="w-1.5 h-1.5 bg-slate-600 rounded-full"></span>
            <span className="text-[11px] text-slate-400">Pembaruan Otomatis</span>
          </div>

          {/* Right Action Controls: Export Report & Account Profile */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Export Report Button */}
            <button
              onClick={onOpenExport}
              title="Unduh / Cetak Laporan"
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 hover:text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              <span className="hidden sm:inline">Export Laporan</span>
            </button>

            {/* Auth / Account Profile Badge */}
            {currentUser ? (
              <div className="flex items-center space-x-1.5 bg-slate-800 border border-slate-700 pl-2.5 pr-1 py-1 rounded-lg">
                <button
                  onClick={onOpenProfileModal}
                  title="Buka Profil Saya & Ubah Kata Sandi"
                  className="flex items-center space-x-2 text-left hover:opacity-90 transition-opacity"
                >
                  <div className="w-6 h-6 rounded-md bg-teal-600 text-white flex items-center justify-center text-xs font-bold uppercase shrink-0">
                    {currentUser.name ? currentUser.name.charAt(0) : 'U'}
                  </div>
                  <div className="flex flex-col text-left">
                    <span className="text-[11px] font-bold text-white max-w-[100px] sm:max-w-[130px] truncate">
                      {currentUser.name}
                    </span>
                    <span className="text-[9px] text-emerald-400 font-semibold uppercase tracking-wider">
                      {currentUser.role === 'ADMIN_1'
                        ? 'Admin 1'
                        : currentUser.role === 'ADMIN_2'
                        ? 'Admin 2'
                        : 'Petugas'}
                    </span>
                  </div>
                </button>

                <button
                  onClick={onOpenProfileModal}
                  title="Buka & Edit Profil Pengguna"
                  className="px-2 py-1 text-[11px] font-bold text-teal-300 bg-teal-950/80 hover:bg-teal-900 border border-teal-800 rounded transition-colors flex items-center space-x-1"
                >
                  <User className="w-3 h-3 text-teal-400" />
                  <span className="hidden md:inline">Profil</span>
                </button>

                <button
                  onClick={onLogout}
                  title="Keluar / Log Out"
                  className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-700 rounded transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuthModal}
                className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/80 rounded-lg transition-all"
              >
                <LogIn className="w-3.5 h-3.5 text-emerald-400" />
                <span>Masuk Akun</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Bar: Tabs & Quick Action Operations */}
      <div className="bg-slate-950/90 border-t border-slate-800/80 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap lg:flex-nowrap items-center justify-between gap-2 py-2.5 overflow-x-auto scrollbar-none">
          {/* Navigation Tabs */}
          <div className="flex items-center space-x-1 shrink-0">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Dasbor Pemantauan</span>
            </button>

            <button
              onClick={() => setActiveTab('matrix')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeTab === 'matrix'
                  ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <Grid className="w-4 h-4" />
              <span>Matriks Pasar</span>
            </button>

            <button
              onClick={() => setActiveTab('trends')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeTab === 'trends'
                  ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <LineChart className="w-4 h-4" />
              <span>Grafik & Tren</span>
            </button>

            <button
              onClick={() => setActiveTab('surveyor')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeTab === 'surveyor'
                  ? 'bg-emerald-600 text-white font-semibold shadow-sm'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              <span>Portal Lapangan</span>
            </button>

            <button
              onClick={() => setActiveTab('ai')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                activeTab === 'ai'
                  ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-semibold shadow-sm'
                  : 'text-purple-300 hover:text-white hover:bg-purple-950/40 border border-purple-800/40'
              }`}
            >
              <Sparkles className="w-4 h-4 text-purple-300" />
              <span>Analisis AI</span>
            </button>
          </div>

          {/* Separator Line */}
          <div className="hidden xl:block h-5 w-px bg-slate-800 shrink-0 mx-1"></div>

          {/* Operations & Data Input Actions */}
          <div className="flex items-center space-x-1.5 shrink-0">
            {/* Quick Survey Input */}
            <button
              onClick={onOpenSurveyModal}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold rounded-lg shadow-md hover:shadow-emerald-900/30 transition-all active:scale-95 whitespace-nowrap"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>+ Input Survei</span>
            </button>

            {/* Commodity Input */}
            <button
              onClick={onOpenCommodityModal}
              title="Input Jenis Komoditas Pangan Baru"
              className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 bg-teal-950/90 hover:bg-teal-900 text-teal-300 border border-teal-700/80 rounded-lg text-xs font-semibold transition-all whitespace-nowrap"
            >
              <Tag className="w-3.5 h-3.5 text-teal-400" />
              <span>+ Komoditas</span>
            </button>

            {/* Admin Action Buttons */}
            {isAdmin && (
              <>
                <button
                  onClick={onOpenMarketModal}
                  title="Kelola Lokasi Target Pasar"
                  className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 bg-emerald-950/90 hover:bg-emerald-900 text-emerald-300 border border-emerald-700/80 rounded-lg text-xs font-semibold transition-all whitespace-nowrap"
                >
                  <Store className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Lokasi Pasar</span>
                </button>

                <button
                  onClick={onOpenAuditLogModal}
                  title="View Log Aktivitas survei & audit"
                  className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 bg-amber-950/90 hover:bg-amber-900 text-amber-200 border border-amber-700/80 rounded-lg text-xs font-semibold transition-all whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5 text-amber-400" />
                  <span>Log Aktivitas</span>
                </button>

                <button
                  onClick={onOpenUserManagementModal}
                  title="Kelola Akun Pengguna"
                  className="inline-flex items-center space-x-1.5 px-2.5 py-1.5 bg-purple-900/80 hover:bg-purple-800 text-purple-200 border border-purple-700/80 rounded-lg text-xs font-semibold transition-all whitespace-nowrap"
                >
                  <Users className="w-3.5 h-3.5 text-purple-400" />
                  <span>Pengguna</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};


