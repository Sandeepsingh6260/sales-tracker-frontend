import React, { useState, useEffect } from 'react';
import { companyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Briefcase, X, AlertCircle } from 'lucide-react';

export default function DealFormModal({ deal, onClose, onSuccess }) {
  const [formData, setFormData] = useState({
    leadId: '',
    dealStage: 'PROPOSAL',
    expectedAmount: '',
    closingDate: '',
  });
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isEditMode = !!deal;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [leadsRes, dealsRes] = await Promise.all([
          companyAPI.getLeads(0, 100),
          companyAPI.getDeals(0, 100),
        ]);
        const dealContent = dealsRes.data?.content || dealsRes.data || [];
        const leadsContent = leadsRes.data?.content || leadsRes.data || [];
        const dealLeadIds = new Set(dealContent.map(d => d.leadId).filter(id => id != null));

        // In edit mode, allow the current lead
        const availableLeads = leadsContent.filter(lead =>
          (lead.status === 'QUALIFIED' || isEditMode) && (!dealLeadIds.has(lead.id) || (deal && deal.leadId === lead.id))
        );
        setLeads(availableLeads);
      } catch (err) {
        console.error('Error loading leads', err);
      }
    };
    fetchData();
  }, [deal, isEditMode]);

  useEffect(() => {
    if (deal) {
      setFormData({
        leadId: deal.leadId || '',
        dealStage: deal.dealStage || 'PROPOSAL',
        expectedAmount: deal.expectedAmount || deal.amount || '',
        closingDate: deal.closingDate ? deal.closingDate.split('T')[0] : '',
      });
    } else {
      setFormData({
        leadId: '',
        dealStage: 'PROPOSAL',
        expectedAmount: '',
        closingDate: '',
      });
    }
  }, [deal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.leadId) {
      setError('Please associate an eligible qualified lead');
      return;
    }
    if (!formData.expectedAmount || parseFloat(formData.expectedAmount) <= 0) {
      setError('Expected deal amount must be greater than 0');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const payload = {
        leadId: parseInt(formData.leadId),
        dealStage: formData.dealStage,
        expectedAmount: parseFloat(formData.expectedAmount),
        closingDate: formData.closingDate ? `${formData.closingDate}T00:00:00` : null,
      };

      if (isEditMode) {
        await companyAPI.updateDeal(deal.id, payload);
        toast.success('Deal updated');
      } else {
        await companyAPI.createDeal(payload);
        toast.success('Deal created successfully!');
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-[#1E293B] border border-white/10 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="bg-[#0F172A]/70 border-b border-white/10 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-heading">
                {isEditMode ? 'Edit Pipeline Deal' : 'Create Pipeline Deal'}
              </h2>
              <p className="text-xs text-slate-400">Configure deal stages and financial projection</p>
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
              Associated Lead / Prospect *
            </label>
            <select
              required
              value={formData.leadId}
              onChange={(e) => setFormData({ ...formData, leadId: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition"
            >
              <option value="">-- Select lead contact --</option>
              {leads.map(lead => (
                <option key={lead.id} value={lead.id}>
                  {lead.name} ({lead.email || lead.phone || 'No email'}) - [{lead.status}]
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Pipeline Stage
            </label>
            <select
              value={formData.dealStage}
              onChange={(e) => setFormData({ ...formData, dealStage: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition"
            >
              <option value="PROPOSAL">PROPOSAL (Initial Quote)</option>
              <option value="NEGOTIATION">NEGOTIATION (Terms Discussion)</option>
              <option value="CLOSED_WON">CLOSED WON (Deal Won)</option>
              <option value="CLOSED_LOST">CLOSED LOST (Closed Unsuccessful)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Expected Deal Value (₹) *
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={formData.expectedAmount}
              onChange={(e) => setFormData({ ...formData, expectedAmount: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition font-tabular"
              placeholder="e.g. 100000"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Expected Close Milestone
            </label>
            <input
              type="date"
              value={formData.closingDate}
              onChange={(e) => setFormData({ ...formData, closingDate: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition"
            />
          </div>

          {/* Buttons */}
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
              {loading ? 'Saving...' : isEditMode ? 'Update Deal' : 'Save Pipeline Deal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}