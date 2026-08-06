import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  ShieldCheck,
  ShieldAlert,
  Trash2,
  CheckCircle,
  XCircle,
  RefreshCw,
  Search,
  X,
  Lock,
  Mail,
  Building,
  User,
  AlertCircle,
  Shield,
  Key,
  FileText,
  Database,
} from 'lucide-react';
import { UserProfile } from '../types';
import { AuditLogViewer } from './AuditLogViewer';

interface UserManagementModalProps {
  currentUser: UserProfile;
  onClose: () => void;
}

export const UserManagementModal: React.FC<UserManagementModalProps> = ({ currentUser, onClose }) => {
  const [activeTab, setActiveTab] = useState<'USERS' | 'AUDIT_LOGS'>('USERS');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form State for Adding New User
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nip, setNip] = useState('');
  const [assignedDistrict, setAssignedDistrict] = useState('Kabupaten Boalemo');
  const [role, setRole] = useState<'PETUGAS' | 'ADMIN_1' | 'ADMIN_2'>('PETUGAS');
  const [isAuthorized, setIsAuthorized] = useState(true);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/users');
      const data = await res.json();
      if (data.success) {
        setUsers(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Toggle Authorization / Permission
  const handleToggleAuthorize = async (userId: string, currentAuthorized: boolean) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      const res = await fetch(`/api/users/${userId}/authorize`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': currentUser.id,
          'x-user-email': currentUser.email,
        },
        body: JSON.stringify({ isAuthorized: !currentAuthorized, userId: currentUser.id }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) =>
          prev.map((u) => (u.id === userId ? { ...u, isAuthorized: !currentAuthorized } : u))
        );
        setActionSuccess(`Status otorisasi pengguna berhasil diperbarui.`);
        setTimeout(() => setActionSuccess(null), 4000);
      } else {
        setActionError(data.error || 'Gagal mengubah status izin');
        setTimeout(() => setActionError(null), 5000);
      }
    } catch (e) {
      setActionError('Gagal menghubungi server');
      setTimeout(() => setActionError(null), 5000);
    }
  };

  // Delete User
  const handleDeleteUser = async (userId: string, userName: string) => {
    setActionError(null);
    setActionSuccess(null);
    if (!window.confirm(`Apakah Anda yakin ingin menghapus akun pengguna "${userName}"?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'x-user-id': currentUser.id,
          'x-user-email': currentUser.email,
        },
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        setActionSuccess(`Akun pengguna "${userName}" berhasil dihapus.`);
        setTimeout(() => setActionSuccess(null), 4000);
      } else {
        setActionError(data.error || 'Gagal menghapus pengguna');
        setTimeout(() => setActionError(null), 5000);
      }
    } catch (e) {
      setActionError('Gagal menghubungi server');
      setTimeout(() => setActionError(null), 5000);
    }
  };

  // Add User Submission
  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          nip,
          assignedDistrict,
          role,
          isAuthorized,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setFormSuccess(`Pengguna baru "${name}" berhasil ditambahkan oleh ${currentUser.role}!`);
        // Reset form
        setName('');
        setEmail('');
        setPassword('');
        setNip('');
        setShowAddForm(false);
        fetchUsers();
      } else {
        setFormError(data.error || 'Gagal menambah pengguna');
      }
    } catch (err) {
      setFormError('Gagal terhubung ke server');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (u.nip && u.nip.includes(searchQuery))
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl my-6 rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 relative flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-500/20 text-purple-400 border border-purple-500/40 rounded-xl">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold">Kelola Akses Pengguna & Log Audit</h2>
                <span className="px-2 py-0.5 text-[10px] font-bold bg-purple-900/80 text-purple-300 border border-purple-700/60 rounded-full">
                  Panel {currentUser.role === 'ADMIN_1' ? 'Admin 1 Utama' : 'Admin 2 Pengawas'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Atur akun email, persetujuan izin survei, dan rekam jejak digital aktivitas petugas
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Tab Navigation */}
            <div className="flex bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setActiveTab('USERS')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'USERS'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Pengguna & Izin</span>
              </button>

              <button
                onClick={() => setActiveTab('AUDIT_LOGS')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeTab === 'AUDIT_LOGS'
                    ? 'bg-teal-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Log Audit (Supabase)</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg transition-colors ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'AUDIT_LOGS' ? (
          <div className="flex-1 overflow-hidden p-4 bg-slate-900">
            <AuditLogViewer isEmbedded />
          </div>
        ) : (
          <>
            {/* Action Toolbar */}
            <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          {/* Search bar */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, email, atau NIP..."
              className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          {/* Buttons */}
          <div className="flex items-center space-x-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-lg shadow transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>{showAddForm ? 'Batal Tambah' : '+ Tambah Pengguna Baru'}</span>
            </button>

            <button
              onClick={fetchUsers}
              title="Segarkan Data"
              className="p-1.5 bg-white text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-100"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notifications */}
        {formSuccess && (
          <div className="mx-6 mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{formSuccess}</span>
          </div>
        )}

        {actionSuccess && (
          <div className="mx-6 mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2 animate-pulse">
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {actionError && (
          <div className="mx-6 mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {/* Main Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Add User Collapsible Form */}
          {showAddForm && (
            <div className="bg-purple-50/70 border border-purple-200/90 rounded-2xl p-5 space-y-4 animate-in fade-in duration-200">
              <div className="flex items-center space-x-2 text-purple-900 border-b border-purple-200 pb-3">
                <ShieldCheck className="w-5 h-5 text-purple-600" />
                <h3 className="text-sm font-bold">Formulir Pendaftaran Pengguna Baru oleh Admin</h3>
              </div>

              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handleAddUser} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="contoh: Rina Wijaya"
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nomor Induk Pegawai (NIP)</label>
                  <input
                    type="text"
                    value={nip}
                    onChange={(e) => setNip(e.target.value)}
                    placeholder="contoh: 199002142015032001"
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Alamat Email Login *</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="rina.wijaya@pantauharga.go.id"
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kata Sandi (Ditentukan Admin) *</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Atur kata sandi..."
                      className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Wilayah Tugas / Kecamatan</label>
                  <select
                    value={assignedDistrict}
                    onChange={(e) => setAssignedDistrict(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="Kabupaten Boalemo">Kabupaten Boalemo</option>
                    <option value="Kecamatan Paguyaman">Kecamatan Paguyaman</option>
                    <option value="Kecamatan Paguyaman Pantai">Kecamatan Paguyaman Pantai</option>
                    <option value="Kecamatan Wonosari">Kecamatan Wonosari</option>
                    <option value="Kecamatan Dulupi">Kecamatan Dulupi</option>
                    <option value="Kecamatan Tilamuta">Kecamatan Tilamuta</option>
                    <option value="Kecamatan Botumoito">Kecamatan Botumoito</option>
                    <option value="Kecamatan Mananggu">Kecamatan Mananggu</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Peran / Role Pengguna</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="PETUGAS">User / Petugas Lapangan (Hanya Input Survei)</option>
                    <option value="ADMIN_1">Admin 1 Utama (Kelola Pengguna & System)</option>
                    <option value="ADMIN_2">Admin 2 Pengawas (Kelola Pengguna & Survei)</option>
                  </select>
                </div>

                <div className="md:col-span-2 flex items-center space-x-3 pt-2">
                  <label className="flex items-center space-x-2 cursor-pointer text-slate-800 font-semibold">
                    <input
                      type="checkbox"
                      checked={isAuthorized}
                      onChange={(e) => setIsAuthorized(e.target.checked)}
                      className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                    />
                    <span>Langsung Berikan Izin / Otorisasi Akses Input Survei</span>
                  </label>
                </div>

                <div className="md:col-span-2 flex justify-end space-x-2 pt-2 border-t border-purple-200">
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-medium rounded-lg"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-lg shadow transition-all"
                  >
                    {submitting ? 'Menyimpan...' : 'Simpan Pengguna'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Users Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="bg-slate-100 px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                Daftar Pengguna Terdaftar ({filteredUsers.length})
              </span>
              <span className="text-[11px] text-slate-500">
                Otorisasi hanya dapat disetujui oleh Admin 1 & Admin 2
              </span>
            </div>

            {loading ? (
              <div className="p-8 text-center text-xs text-slate-500">Memuat data pengguna...</div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                Tidak ada pengguna yang cocok dengan pencarian.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 font-semibold border-b border-slate-200">
                      <th className="p-3">Nama Pengguna & NIP</th>
                      <th className="p-3">Email Login</th>
                      <th className="p-3">Wilayah</th>
                      <th className="p-3">Peran / Role</th>
                      <th className="p-3">Izin Input Survei</th>
                      <th className="p-3 text-right">Tindakan Admin</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredUsers.map((u) => {
                      const isAdmin = u.role === 'ADMIN_1' || u.role === 'ADMIN_2';

                      return (
                        <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="p-3 font-medium text-slate-900">
                            <div>{u.name}</div>
                            {u.nip && <div className="text-[10px] text-slate-500 font-mono">NIP: {u.nip}</div>}
                          </td>

                          <td className="p-3 text-slate-600 font-mono text-[11px]">{u.email}</td>

                          <td className="p-3 text-slate-600">{u.assignedDistrict || '-'}</td>

                          <td className="p-3">
                            {u.role === 'ADMIN_1' ? (
                              <span className="px-2 py-0.5 bg-purple-100 text-purple-800 border border-purple-300 font-bold text-[10px] rounded-full">
                                Admin 1 Utama
                              </span>
                            ) : u.role === 'ADMIN_2' ? (
                              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-800 border border-indigo-300 font-bold text-[10px] rounded-full">
                                Admin 2 Pengawas
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 bg-slate-100 text-slate-700 border border-slate-300 font-medium text-[10px] rounded-full">
                                Petugas Lapangan
                              </span>
                            )}
                          </td>

                          <td className="p-3">
                            {u.isAuthorized ? (
                              <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-full font-bold text-[11px]">
                                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Izin Diberikan</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-rose-100 text-rose-800 border border-rose-300 rounded-full font-bold text-[11px]">
                                <XCircle className="w-3.5 h-3.5 text-rose-600" />
                                <span>Belum/TIDAK Diizinkan</span>
                              </span>
                            )}
                          </td>

                          <td className="p-3 text-right space-x-2">
                            {/* Toggle Permission Button */}
                            {u.role === 'ADMIN_1' ? (
                              <span className="inline-flex px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed">
                                Tidak Dapat Dibekukan
                              </span>
                            ) : (
                              <button
                                onClick={() => handleToggleAuthorize(u.id, u.isAuthorized)}
                                title={
                                  u.isAuthorized
                                    ? 'Bekukan izin pengguna ini (Tidak dapat input survei)'
                                    : 'Berikan izin resmi kepada pengguna ini untuk input survei'
                                }
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all ${
                                  u.isAuthorized
                                    ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300'
                                    : 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-700 shadow-sm'
                                }`}
                              >
                                {u.isAuthorized ? 'Bekukan Izin' : 'Berikan Izin'}
                              </button>
                            )}

                            {/* Delete User Button */}
                            {u.role !== 'ADMIN_1' && (
                              <button
                                onClick={() => handleDeleteUser(u.id, u.name)}
                                title="Hapus Akun Pengguna"
                                className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </>
    )}

        {/* Modal Footer */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500 shrink-0">
          <span>
            Terhubung sebagai <strong className="text-slate-800 font-semibold">{currentUser.name}</strong> ({currentUser.email})
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold rounded-lg"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
