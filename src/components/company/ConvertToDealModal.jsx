import React, { useState } from 'react';
import { ArrowUpRight, X, AlertCircle } from 'lucide-react';

export default function ConvertToDealModal({ lead, onClose, onConfirm }) {
  const [expectedAmount, setExpectedAmount] = useState('');
  const [closingDate, setClosingDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!expectedAmount || parseFloat(expectedAmount) <= 0) {
      setError('Expected deal amount must be greater than 0');
      return;
    }

    if (closingDate) {
      const selectedDate = new Date(closingDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        setError('Target closing date cannot be in the past. Select today or a future date.');
        return;
      }
    }

    setLoading(true);
    setError('');
    try {
      await onConfirm({
        leadId: lead.id,
        assignedToId: lead.assignedToId,
        expectedAmount: parseFloat(expectedAmount),
        closingDate: closingDate ? `${closingDate}T00:00:00` : null,
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Deal conversion failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-[#1E293B] border border-white/10 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="bg-[#0F172A]/70 border-b border-white/10 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <ArrowUpRight className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-heading">
                Convert to Pipeline Deal
              </h2>
              <p className="text-xs text-slate-400">Promote qualified lead to active sales deal</p>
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

          {/* Lead Context Pill */}
          <div className="p-3 rounded-xl bg-white/[0.04] border border-white/5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[#6366F1]/20 text-[#6366F1] font-bold flex items-center justify-center text-xs">
              {lead?.name?.charAt(0).toUpperCase() || 'L'}
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-semibold text-white truncate">{lead?.name}</div>
              <div className="text-[11px] text-slate-400 truncate">{lead?.email || lead?.phone || 'Qualified Lead'}</div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Expected Deal Value (₹) *
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={expectedAmount}
              onChange={(e) => setExpectedAmount(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition font-tabular"
              placeholder="e.g. 75000"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Target Close Date
            </label>
            <input
              type="date"
              value={closingDate}
              onChange={(e) => setClosingDate(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition"
            />
            <p className="text-[11px] text-slate-400 mt-1">Select an expected closing milestone.</p>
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
              className="px-5 py-2 bg-gradient-to-r from-[#10B981] to-[#38BDF8] hover:opacity-95 text-white rounded-xl shadow-glow text-xs font-semibold transition disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? 'Creating Deal...' : 'Confirm & Create Deal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}