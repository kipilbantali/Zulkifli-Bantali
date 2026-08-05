import React, { useState } from 'react';
import { LogIn, KeyRound, ShieldAlert, CheckCircle2, User, Lock, Mail, AlertTriangle, X } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthModalProps {
  onClose: () => void;
  onLoginSuccess: (user: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ onClose, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const result = await res.json();
      if (result.success) {
        onLoginSuccess(result.data);
      } else {
        setErrorMsg(result.error || 'Gagal masuk. Periksa kembali email dan kata sandi Anda.');
      }
    } catch (err: any) {
      setErrorMsg('Gagal terhubung ke server autentikasi.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (emailVal: string, passVal: string) => {
    setEmail(emailVal);
    setPassword(passVal);
    setErrorMsg(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border border-slate-200 overflow-hidden relative animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 rounded-xl">
              <KeyRound className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Masuk Aplikasi PantauHarga</h2>
              <p className="text-xs text-slate-400">Verifikasi Izin & Otorisasi Pengguna</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Rule Note Banner */}
          <div className="p-3.5 bg-amber-50 border border-amber-200/80 rounded-xl flex items-start space-x-3 text-amber-900 text-xs leading-relaxed">
            <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block text-amber-950 mb-0.5">Persyaratan Izin Admin:</span>
              Input survei harga pasar hanya diizinkan bagi Pengguna / Petugas yang telah diberikan izin resmi oleh{' '}
              <strong className="font-semibold text-amber-900">Admin 1</strong> atau{' '}
              <strong className="font-semibold text-amber-900">Admin 2</strong>.
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-start space-x-2.5 animate-shake">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Alamat Email Pengguna / Admin
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="contoh: budi.santoso@pantauharga.go.id"
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Kata Sandi</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi..."
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? 'Memverifikasi...' : 'Masuk Akun'}</span>
            </button>
          </form>

          {/* Preset Quick Login Buttons for Demo */}
          <div className="border-t border-slate-100 pt-4 space-y-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Pilihan Cepat Pengujian Role (Demo):
            </span>

            <div className="grid grid-cols-1 gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => handleQuickFill('admin1@pantauharga.go.id', 'admin123password')}
                className="w-full text-left p-2 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-200/80 flex items-center justify-between group transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <span className="px-1.5 py-0.5 bg-purple-700 text-white text-[10px] font-bold rounded">Admin 1</span>
                  <span className="font-medium text-slate-800">Bambang S. (Admin Utama)</span>
                </div>
                <span className="text-[10px] text-purple-700 font-mono group-hover:underline">Gunakan</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('admin2@pantauharga.go.id', 'admin234password')}
                className="w-full text-left p-2 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200/80 flex items-center justify-between group transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <span className="px-1.5 py-0.5 bg-indigo-700 text-white text-[10px] font-bold rounded">Admin 2</span>
                  <span className="font-medium text-slate-800">Siti R. (Admin Pengawas)</span>
                </div>
                <span className="text-[10px] text-indigo-700 font-mono group-hover:underline">Gunakan</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('budi.santoso@pantauharga.go.id', 'petugas123password')}
                className="w-full text-left p-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-200/80 flex items-center justify-between group transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <span className="px-1.5 py-0.5 bg-emerald-700 text-white text-[10px] font-bold rounded">User (Izin Aktif)</span>
                  <span className="font-medium text-slate-800">Budi S. (Petugas Wil. I)</span>
                </div>
                <span className="text-[10px] text-emerald-700 font-mono group-hover:underline">Gunakan</span>
              </button>

              <button
                type="button"
                onClick={() => handleQuickFill('ahmad.fauzi@pantauharga.go.id', 'petugas123password')}
                className="w-full text-left p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 flex items-center justify-between group transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <span className="px-1.5 py-0.5 bg-rose-600 text-white text-[10px] font-bold rounded">User (Belum Diizinkan)</span>
                  <span className="font-medium text-slate-800">Ahmad F. (Pending Izin)</span>
                </div>
                <span className="text-[10px] text-slate-600 font-mono group-hover:underline">Uji Coba Cek Izin</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
