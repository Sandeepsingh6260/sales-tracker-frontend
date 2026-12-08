import React, { useState, useEffect } from 'react';
import { companyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Target, X, AlertCircle } from 'lucide-react';

export default function TargetFormModal({ target, onClose, onSuccess }) {
  const [form, setForm] = useState({
    userId: '',
    targetMonth: new Date().getMonth() + 1,
    targetYear: new Date().getFullYear(),
    targetAmount: ''
  });
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isEditMode = !!target;

  useEffect(() => {
    if (target) {
      setForm({
        userId: target.userId,
        targetMonth: target.targetMonth,
        targetYear: target.targetYear,
        targetAmount: target.targetAmount
      });
    } else {
      setForm({
        userId: '',
        targetMonth: new Date().getMonth() + 1,
        targetYear: new Date().getFullYear(),
        targetAmount: ''
      });
    }
  }, [target]);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const res = await companyAPI.getUsers(0, 100);
      setUsers(res.data.content || res.data || []);
    } catch (err) {
      toast.error('Failed to load users');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.userId) {
      setError('Please select a team member');
      return;
    }
    if (!form.targetAmount || parseFloat(form.targetAmount) <= 0) {
      setError('Target quota amount must be greater than zero');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const payload = {
        userId: parseInt(form.userId),
        targetMonth: parseInt(form.targetMonth),
        targetYear: parseInt(form.targetYear),
        targetAmount: parseFloat(form.targetAmount)
      };

      if (isEditMode) {
        await companyAPI.updateTarget(target.id, payload);
        toast.success('Target quota updated');
      } else {
        await companyAPI.createTarget(payload);
        toast.success('Monthly sales target assigned!');
      }
      onSuccess();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Operation failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-[#1E293B] border border-white/10 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="bg-[#0F172A]/70 border-b border-white/10 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-heading">
                {isEditMode ? 'Modify Sales Target' : 'Assign Sales Target Quota'}
              </h2>
              <p className="text-xs text-slate-400">Establish revenue performance benchmark for representative</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-500/20 border border-red-500/30 text-red-300 p-3 rounded-xl text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Assigned Representative *
            </label>
            <select
              required
              disabled={isEditMode}
              value={form.userId}
              onChange={(e) => setForm({ ...form, userId: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition disabled:opacity-50"
            >
              <option value="">-- Select sales team member --</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.roles?.map(r => r.roleName || r).join(', ') || 'Member'})
                </option>
              ))}
            </select>
            {users.length === 0 && (
              <p className="text-[11px] text-amber-400 mt-1">
                Add team members first to assign individual targets.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Target Month
              </label>
              <select
                value={form.targetMonth}
                onChange={(e) => setForm({ ...form, targetMonth: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition"
              >
                {months.map((m, idx) => (
                  <option key={idx} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Target Year
              </label>
              <input
                type="number"
                value={form.targetYear}
                onChange={(e) => setForm({ ...form, targetYear: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition font-tabular"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Target Revenue Quota (₹) *
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={form.targetAmount}
              onChange={(e) => setForm({ ...form, targetAmount: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition font-tabular"
              placeholder="e.g. 150000"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 text-xs font-medium transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 bg-gradient-to-r from-[#6366F1] to-[#38BDF8] hover:opacity-95 text-white rounded-xl shadow-glow text-xs font-semibold transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? 'Saving...' : isEditMode ? 'Update Target' : 'Assign Target Quota'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}