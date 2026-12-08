import React, { useState, useEffect } from 'react';
import { companyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { DollarSign, X, AlertCircle } from 'lucide-react';

export default function SaleFormModal({ sale, deal, onClose, onSuccess, defaultDealId }) {
  const [formData, setFormData] = useState({
    dealId: defaultDealId || deal?.id || '',
    saleAmount: deal?.expectedAmount || '',
    paymentStatus: 'PAID',
    invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
    saleDate: new Date().toISOString().split('T')[0],
  });
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const isEditMode = !!sale;

  useEffect(() => {
    companyAPI.getDeals(0, 100)
      .then(res => {
        const content = res.data?.content || res.data || [];
        setDeals(content);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (sale) {
      setFormData({
        dealId: sale.dealId || '',
        saleAmount: sale.saleAmount || '',
        paymentStatus: sale.paymentStatus || 'PAID',
        invoiceNumber: sale.invoiceNumber || '',
        saleDate: sale.saleDate ? sale.saleDate.split('T')[0] : new Date().toISOString().split('T')[0],
      });
    } else if (deal) {
      setFormData({
        dealId: deal.id,
        saleAmount: deal.expectedAmount || deal.amount || '',
        paymentStatus: 'PAID',
        invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
        saleDate: new Date().toISOString().split('T')[0],
      });
    }
  }, [sale, deal]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.dealId) {
      setError('Please choose an associated deal');
      return;
    }
    if (!formData.saleAmount || parseFloat(formData.saleAmount) <= 0) {
      setError('Sale amount must be greater than zero');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const payload = {
        dealId: parseInt(formData.dealId),
        saleAmount: parseFloat(formData.saleAmount),
        paymentStatus: formData.paymentStatus,
        invoiceNumber: formData.invoiceNumber.trim(),
        saleDate: new Date(formData.saleDate).toISOString()
      };

      if (isEditMode) {
        await companyAPI.updateSale(sale.id, payload);
        toast.success('Sale record updated successfully');
      } else {
        await companyAPI.createSale(payload);
        toast.success('Sale recorded successfully!');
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
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <DollarSign className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white font-heading">
                {isEditMode ? 'Edit Sale Transaction' : 'Record Realized Sale'}
              </h2>
              <p className="text-xs text-slate-400">Log invoice, payment confirmation, and revenue credit</p>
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
              Associated Deal *
            </label>
            <select
              required
              value={formData.dealId}
              onChange={(e) => {
                const selected = deals.find(d => String(d.id) === e.target.value);
                setFormData({
                  ...formData,
                  dealId: e.target.value,
                  saleAmount: selected?.expectedAmount || formData.saleAmount
                });
              }}
              className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition"
            >
              <option value="">-- Select deal to credit --</option>
              {deals.map(d => (
                <option key={d.id} value={d.id}>
                  Deal #{d.id} - ₹{(d.expectedAmount || d.amount || 0).toLocaleString()} ({d.dealStage})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Sale Amount (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.saleAmount}
                onChange={(e) => setFormData({ ...formData, saleAmount: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition font-tabular"
                placeholder="50000"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Payment Status
              </label>
              <select
                value={formData.paymentStatus}
                onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition"
              >
                <option value="PAID">PAID (Completed)</option>
                <option value="PARTIAL">PARTIAL</option>
                <option value="PENDING">PENDING</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Invoice Reference #
              </label>
              <input
                type="text"
                value={formData.invoiceNumber}
                onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition font-tabular"
                placeholder="INV-10023"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">
                Sale Date
              </label>
              <input
                type="date"
                value={formData.saleDate}
                onChange={(e) => setFormData({ ...formData, saleDate: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white text-sm focus:border-[#10B981] focus:ring-1 focus:ring-[#10B981] outline-none transition"
              />
            </div>
          </div>

          {/* Action Buttons */}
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
              {loading ? 'Recording...' : isEditMode ? 'Update Record' : 'Confirm Sale Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}