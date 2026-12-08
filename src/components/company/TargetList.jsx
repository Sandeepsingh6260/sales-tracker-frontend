import React, { useState, useEffect } from 'react';
import { companyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import TargetFormModal from './TargetFormModal';
import Pagination from '../common/Pagination';
import { useAuth } from '../../context/AuthContext';
import { Target, TrendingUp, RefreshCw, Plus, Edit3, Trash2 } from 'lucide-react';

export default function TargetList() {
  const { hasPermission, isCompanyAdmin } = useAuth();
  const canAdd = hasPermission('TARGET_CREATE') || isCompanyAdmin;
  const canEdit = hasPermission('TARGET_UPDATE') || isCompanyAdmin;
  const canDelete = hasPermission('TARGET_DELETE') || isCompanyAdmin;

  const [targets, setTargets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTarget, setEditingTarget] = useState(null);

  const loadTargets = async (pageNum = 0) => {
    setLoading(true);
    try {
      const res = await companyAPI.getTargets(pageNum, 20);
      const content = res.data?.content || res.data || [];
      setTargets(content);
      setPage(res.data?.number || 0);
      setTotalPages(res.data?.totalPages || 1);
    } catch (err) {
      toast.error('Failed to load targets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTargets();
  }, []);

  const handleDelete = async (id) => {
    if (!canDelete) return toast.error('No permission to delete targets');
    if (window.confirm('Delete this sales quota target?')) {
      try {
        await companyAPI.deleteTarget(id);
        toast.success('Target deleted');
        loadTargets(page);
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  const handleEdit = (t) => {
    if (!canEdit) return toast.error('No permission to edit targets');
    setEditingTarget(t);
    setModalOpen(true);
  };

  const totalTargetAmount = targets.reduce((sum, t) => sum + (t.targetAmount || 0), 0);

  const monthsNames = [
    '', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="aurora-h2 text-2xl font-bold">
            Sales Targets & Quotas
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Assign and track monthly revenue benchmarks across the sales team
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadTargets(page)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition text-xs flex items-center justify-center"
            title="Refresh targets list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {canAdd && (
            <button
              onClick={() => {
                setEditingTarget(null);
                setModalOpen(true);
              }}
              className="aurora-btn px-4 py-2 text-xs flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Assign Target</span>
            </button>
          )}
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="aurora-card p-4 border border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wider">Total Quota Assigned</div>
            <div className="text-2xl font-bold text-white font-tabular mt-1">
              ₹{totalTargetAmount.toLocaleString()}
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        <div className="aurora-card p-4 border border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#06B6D4] uppercase tracking-wider">Active Targets</div>
            <div className="text-2xl font-bold text-[#06B6D4] font-tabular mt-1">
              {targets.length} reps assigned
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Target className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Target Table */}
      <div className="aurora-card border border-white/10 overflow-hidden">
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-400 mt-4">Loading sales targets...</p>
          </div>
        ) : targets.length === 0 ? (
          <div className="p-16 text-center">
            <Target className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-white">No Targets Configured</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Your database is clean! Assign monthly quotas to your representatives to track pacing on the dashboard.
            </p>
            {canAdd && (
              <button
                onClick={() => {
                  setEditingTarget(null);
                  setModalOpen(true);
                }}
                className="mt-4 aurora-btn px-4 py-2 text-xs flex items-center gap-1.5 mx-auto"
              >
                <Plus className="w-4 h-4" /> Assign First Target
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="aurora-table">
              <thead>
                <tr>
                  <th>Sales Representative</th>
                  <th>Target Period</th>
                  <th>Revenue Quota</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                {targets.map(t => (
                  <tr key={t.id} className="hover:bg-white/[0.04] transition">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-[#6366F1]/20 text-[#6366F1] font-bold flex items-center justify-center text-xs">
                          {t.userName?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="font-semibold text-white">{t.userName || `User #${t.userId}`}</div>
                      </div>
                    </td>
                    <td className="p-4 text-slate-300">
                      <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-medium">
                        {monthsNames[t.targetMonth] || t.targetMonth} {t.targetYear}
                      </span>
                    </td>
                    <td className="p-4 font-bold text-white font-tabular text-sm">
                      ₹{(t.targetAmount || 0).toLocaleString()}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {canEdit && (
                          <button
                            onClick={() => handleEdit(t)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                            title="Edit target"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => handleDelete(t.id)}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition"
                            title="Delete target"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {totalPages > 1 && (
          <div className="p-4 border-t border-white/10 bg-[#0F172A]/50">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={(p) => loadTargets(p)}
            />
          </div>
        )}
      </div>

      {modalOpen && (
        <TargetFormModal
          target={editingTarget}
          onClose={() => {
            setModalOpen(false);
            setEditingTarget(null);
          }}
          onSuccess={() => loadTargets(page)}
        />
      )}
    </div>
  );
}