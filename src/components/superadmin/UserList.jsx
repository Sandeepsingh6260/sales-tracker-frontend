import React, { useState, useEffect } from 'react';
import { superAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import EditUserModal from './EditUserModal';
import Pagination from '../common/Pagination';
import { Edit3, Trash2, RefreshCw, Shield, Building2 } from 'lucide-react';

export default function UserList({ darkMode }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const loadUsers = async (pageNum = 0) => {
    setLoading(true);
    try {
      const res = await superAdminAPI.getAllUsers(pageNum, 10);
      setUsers(res.data.content || []);
      setPage(res.data.number || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete user "${name}"?`)) {
      try {
        await superAdminAPI.deleteUser(id);
        toast.success('User deleted');
        loadUsers(page);
      } catch (err) { toast.error('Delete failed'); }
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await superAdminAPI.toggleUserStatus(id);
      toast.success(`User ${currentStatus === 'ACTIVE' ? 'deactivated' : 'activated'}`);
      loadUsers(page);
    } catch (err) { toast.error('Status change failed'); }
  };

  const handleEdit = (user) => {
    setSelectedUser(user);
    setShowEditModal(true);
  };

  const handleUpdateUser = async (updatedData) => {
    try {
      await superAdminAPI.updateUser(selectedUser.id, updatedData);
      toast.success('User updated');
      setShowEditModal(false);
      loadUsers(page);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-slate-400 mt-3">Loading platform users...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#080C14]/50">
        <table className="min-w-full divide-y divide-white/10">
          <thead className="bg-[#0D1322]">
            <tr>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">User ID</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Member Name</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Email Address</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Assigned Company</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Security Roles</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
              <th className="px-5 py-3.5 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-white/[0.02] transition">
                <td className="px-5 py-4 whitespace-nowrap text-xs font-mono text-slate-400">#{user.id}</td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center font-bold uppercase text-xs">
                      {user.name?.charAt(0) || 'U'}
                    </div>
                    <span className="text-xs font-bold text-white">{user.name}</span>
                  </div>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-300 font-mono">{user.email}</td>
                <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-400">
                  <div className="flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>{user.companyName || (user.companyId ? `Company #${user.companyId}` : 'Super Admin / Global')}</span>
                  </div>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-xs">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/5 text-emerald-300 border border-emerald-500/20 text-[11px] font-medium inline-flex items-center gap-1">
                    <Shield className="w-3 h-3 text-emerald-400" />
                    {user.roles ? user.roles.join(', ') : 'User'}
                  </span>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <span className={`px-2.5 py-1 inline-flex text-[11px] font-bold rounded-full border ${
                    user.status === 'ACTIVE' 
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' 
                      : 'bg-red-500/15 text-red-300 border-red-500/30'
                  }`}>
                    {user.status}
                  </span>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button 
                      onClick={() => handleEdit(user)} 
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-cyan-500/20 text-slate-400 hover:text-cyan-300 transition" 
                      title="Edit User"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleToggleStatus(user.id, user.status)} 
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-emerald-500/20 text-slate-400 hover:text-emerald-300 transition" 
                      title="Toggle Status"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(user.id, user.name)} 
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition" 
                      title="Delete User"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan="7" className="px-6 py-12 text-center text-slate-500 text-xs">
                  No platform users found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={page} totalPages={totalPages} onPageChange={loadUsers} />
      {showEditModal && selectedUser && (
        <EditUserModal user={selectedUser} onClose={() => setShowEditModal(false)} onSave={handleUpdateUser} darkMode={darkMode} />
      )}
    </div>
  );
}