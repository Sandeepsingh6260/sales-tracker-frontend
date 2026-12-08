import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { companyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import UserFormModal from './UserFormModal';
import Pagination from '../common/Pagination';
import { useAuth } from '../../context/AuthContext';
import { ShieldCheck, UserPlus, Search, RefreshCw, Users, Edit3, Trash2 } from 'lucide-react';

export default function UserList() {
  const { hasPermission, isCompanyAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const canView = hasPermission('USER_VIEW') || isCompanyAdmin;
  const canCreate = hasPermission('USER_CREATE') || isCompanyAdmin;
  const canUpdate = hasPermission('USER_UPDATE') || isCompanyAdmin;
  const canDelete = hasPermission('USER_DELETE') || isCompanyAdmin;

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // Check URL query parameter to auto open creation modal
  useEffect(() => {
    if (searchParams.get('action') === 'create' && canCreate) {
      setEditingUser(null);
      setModalOpen(true);
      setSearchParams({});
    }
  }, [searchParams, canCreate, setSearchParams]);

  const loadUsers = async (pageNum = 0) => {
    setLoading(true);
    try {
      const res = await companyAPI.getUsers(pageNum, 20);
      const content = res.data?.content || res.data || [];
      setUsers(content);
      setPage(res.data?.number || 0);
      setTotalPages(res.data?.totalPages || 1);
    } catch (err) {
      toast.error('Failed to load company team members');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (canView) {
      loadUsers(0);
    }
  }, [canView]);

  const handleDelete = async (id, name) => {
    if (!canDelete) {
      toast.error('Permission denied: cannot delete members');
      return;
    }
    if (window.confirm(`Are you sure you want to remove team member "${name}"?`)) {
      try {
        await companyAPI.deleteUser(id);
        toast.success('Member removed');
        loadUsers(page);
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  const handleToggleStatus = async (id) => {
    if (!canUpdate && !canDelete) {
      toast.error('Permission denied: cannot alter member status');
      return;
    }
    try {
      await companyAPI.toggleUserStatus(id);
      toast.success('Account status updated');
      loadUsers(page);
    } catch (err) {
      toast.error('Status change failed');
    }
  };

  const handleEdit = (u) => {
    if (!canUpdate) {
      toast.error('Permission denied: cannot edit members');
      return;
    }
    setEditingUser(u);
    setModalOpen(true);
  };

  if (!canView) {
    return (
      <div className="salestracker-card p-12 text-center border border-white/10 max-w-md mx-auto my-12">
        <ShieldCheck className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-white">Directory Access Restricted</h2>
        <p className="text-xs text-slate-400 mt-1">
          You do not have permission to view company team members. Contact your Company Administrator.
        </p>
      </div>
    );
  }

  // Filtered members
  const filteredUsers = users.filter(u => {
    const matchesSearch =
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.phone?.includes(searchTerm);
    const matchesRole =
      roleFilter === 'ALL' || u.roles?.some(r => (r.roleName || r) === roleFilter);
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="aurora-h2 text-2xl font-bold">
            Team Members & Access
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage sales representatives, managers, role permissions, and access status
          </p>
        </div>

        {canCreate && (
          <button
            onClick={() => {
              setEditingUser(null);
              setModalOpen(true);
            }}
            className="salestracker-btn-primary px-4 py-2 text-xs flex items-center gap-2 self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>Onboard Member</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="aurora-card p-4 flex flex-col sm:flex-row items-center justify-between gap-4 border border-white/10">
        <div className="flex-1 w-full sm:w-auto relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search by member name, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white placeholder-slate-400 text-xs focus:outline-none focus:border-emerald-500 transition"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 transition"
          >
            <option value="ALL">All Roles</option>
            <option value="COMPANY_ADMIN">Company Admin</option>
            <option value="SALES_MANAGER">Sales Manager</option>
            <option value="SALES_EXECUTIVE">Sales Executive</option>
            <option value="VIEWER">Viewer</option>
          </select>

          <button
            onClick={() => loadUsers(page)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition text-xs flex items-center justify-center"
            title="Refresh team members"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Members Table */}
      <div className="aurora-card border border-white/10 overflow-hidden">
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-400 mt-4">Loading members directory...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-16 text-center">
            <Users className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-white">No Team Members Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Your database is clean! Add new sales executives or managers to build your revenue team.
            </p>
            {canCreate && (
              <button
                onClick={() => {
                  setEditingUser(null);
                  setModalOpen(true);
                }}
                className="mt-4 salestracker-btn-primary px-4 py-2 text-xs"
              >
                + Onboard First Member
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="aurora-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Contact</th>
                  <th>Assigned Roles & Scope</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                {filteredUsers.map((member) => {
                  const roleNames = member.roles?.map(r => r.roleName || r) || [];
                  const isActive = member.status === 'ACTIVE' || member.status == null;

                  return (
                    <tr key={member.id} className="hover:bg-white/[0.04] transition">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#6366F1] to-[#a855f7] flex items-center justify-center text-white font-bold text-xs flex-shrink-0 shadow-sm">
                            {member.name?.charAt(0).toUpperCase() || 'M'}
                          </div>
                          <div>
                            <div className="font-semibold text-white">{member.name}</div>
                            <div className="text-[11px] text-slate-400">ID: #{member.id}</div>
                          </div>
                        </div>
                      </td>

                      <td className="p-4">
                        <div className="text-white">{member.email}</div>
                        <div className="text-[11px] text-slate-400">{member.phone || 'No phone'}</div>
                      </td>

                      <td className="p-4">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex flex-wrap gap-1.5">
                            {roleNames.map((r, i) => (
                              <span
                                key={i}
                                className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#6366F1]/20 text-[#6366F1] border border-[#6366F1]/30"
                              >
                                {r.replace('_', ' ')}
                              </span>
                            ))}
                          </div>
                          {member.permissions && member.permissions.length > 0 && (
                            <span className="text-[10px] text-emerald-400 font-mono">
                              {member.permissions.length} active permissions
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-4">
                        {canUpdate || canDelete ? (
                          <button
                            onClick={() => handleToggleStatus(member.id)}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition flex items-center gap-1.5 ${
                              isActive
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30'
                                : 'bg-slate-700 text-slate-400 border border-slate-600 hover:bg-slate-600'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                            <span>{isActive ? 'ACTIVE' : 'INACTIVE'}</span>
                          </button>
                        ) : (
                          <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 ${
                            isActive ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400' : 'bg-slate-400'}`} />
                            <span>{isActive ? 'ACTIVE' : 'INACTIVE'}</span>
                          </span>
                        )}
                      </td>

                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {canUpdate && (
                            <button
                              onClick={() => handleEdit(member)}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                              title="Edit member permissions"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(member.id, member.name)}
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition"
                              title="Remove member"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="p-4 border-t border-white/10 bg-[#0F172A]/50">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={(p) => loadUsers(p)}
            />
          </div>
        )}
      </div>

      {modalOpen && (
        <UserFormModal
          user={editingUser}
          onClose={() => setModalOpen(false)}
          onSuccess={() => loadUsers(page)}
        />
      )}
    </div>
  );
}