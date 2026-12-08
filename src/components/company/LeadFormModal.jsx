import React, { useState, useEffect } from 'react';
import { companyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Target, X, AlertCircle } from 'lucide-react';

export default function LeadFormModal({ lead, onClose, onSuccess, usersList = [] }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    source: 'Website',
    assignedToId: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isEditMode = !!lead;

  useEffect(() => {
    if (lead) {
      setFormData({
        name: lead.name || '',
        email: lead.email || '',
        phone: lead.phone || '',
        source: lead.source || 'Website',
        assignedToId: lead.assignedToId || ''
      });
    } else {
      setFormData({
        name: '',
        email: '',
        phone: '',
        source: 'Website',
        assignedToId: ''
      });
    }
  }, [lead]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
      setError('Full Name and Email are required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        source: formData.source,
        assignedToId: formData.assignedToId ? Number(formData.assignedToId) : null
      };
      if (isEditMode) {
        await companyAPI.updateLead(lead.id, payload);
        toast.success('Lead updated successfully');
      } else {
        await companyAPI.createLead(payload);
        toast.success('Lead created successfully');
      }
      onSuccess();
      onClose();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || 'Operation failed';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-[#1E293B] border border-white/10 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="bg-[#0F172A]/70 border-b border-white/10 px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Target className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-heading">
                {isEditMode ? 'Edit Lead Record' : 'Register New Lead'}
              </h2>
              <p className="text-xs text-slate-400">Capture prospect contact and acquisition source</p>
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition"
                placeholder="e.g. Acme Corporation / Rajesh Kumar"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Email Address
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition"
                placeholder="prospect@company.com"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Phone Number
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition"
                placeholder="+91 98765 43210"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Acquisition Channel
              </label>
              <select
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition"
              >
                <option value="Website">Website Inbound</option>
                <option value="LinkedIn">LinkedIn Outreach</option>
                <option value="Referral">Client Referral</option>
                <option value="Direct Call">Direct Call / In-Person</option>
                <option value="Email Campaign">Email Campaign</option>
                <option value="Trade Show">Trade Show / Event</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
              Assigned Representative
            </label>
            <select
              value={formData.assignedToId}
              onChange={(e) => setFormData({ ...formData, assignedToId: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] outline-none transition"
            >
              <option value="">-- Leave Unassigned --</option>
              {usersList.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.roles?.join(', ') || 'Rep'})
                </option>
              ))}
            </select>
            {usersList.length === 0 && (
              <p className="text-[11px] text-amber-400/80 mt-1">
                Tip: Add sales members in Team Members to assign leads.
              </p>
            )}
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
              {loading ? 'Saving...' : isEditMode ? 'Update Lead' : 'Save & Register Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}