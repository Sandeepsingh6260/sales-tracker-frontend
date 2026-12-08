import React, { useState, useEffect } from 'react';
import { companyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import SaleFormModal from './SaleFormModal';
import Pagination from '../common/Pagination';
import { useAuth } from '../../context/AuthContext';
import { DollarSign, Receipt, RefreshCw, Plus, Edit3, Trash2, CreditCard } from 'lucide-react';

export default function SaleList() {
  const { hasPermission, isCompanyAdmin } = useAuth();
  const canAdd = hasPermission('SALE_CREATE') || isCompanyAdmin;
  const canEdit = hasPermission('SALE_UPDATE') || isCompanyAdmin;
  const canDelete = hasPermission('SALE_DELETE') || isCompanyAdmin;

  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSale, setEditingSale] = useState(null);

  const loadSales = async (pageNum = 0) => {
    setLoading(true);
    try {
      const res = await companyAPI.getSales(pageNum, 20);
      const content = res.data?.content || res.data || [];
      setSales(content);
      setPage(res.data?.number || 0);
      setTotalPages(res.data?.totalPages || 1);
    } catch (err) {
      toast.error('Failed to load sales');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSales();
  }, []);

  const handleDelete = async (id) => {
    if (!canDelete) return toast.error('No permission to delete sales');
    if (window.confirm('Are you sure you want to delete this sales record?')) {
      try {
        await companyAPI.deleteSale(id);
        toast.success('Sale deleted');
        loadSales(page);
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  const handleEdit = (s) => {
    if (!canEdit) return toast.error('No permission to edit sales');
    setEditingSale(s);
    setModalOpen(true);
  };

  const totalSalesRevenue = sales.reduce((sum, s) => sum + (s.saleAmount || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="aurora-h2 text-2xl font-bold">
            Billing Gateway & Ledger
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Automated reporting, ledger reconciliations, & tax grids
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadSales(page)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition text-xs flex items-center justify-center"
            title="Refresh sales list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {canAdd && (
            <button
              onClick={() => {
                setEditingSale(null);
                setModalOpen(true);
              }}
              className="aurora-btn px-4 py-2 text-xs flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Record Transaction</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="aurora-card p-4 border border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wider">Total Recorded Sales</div>
            <div className="text-2xl font-bold text-emerald-400 font-tabular mt-1">
              ₹{totalSalesRevenue.toLocaleString()}
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

        <div className="aurora-card p-4 border border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#06B6D4] uppercase tracking-wider">Invoices Issued</div>
            <div className="text-2xl font-bold text-[#06B6D4] font-tabular mt-1">
              {sales.length} transactions
            </div>
          </div>
          <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Receipt className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Sales Table */}
      <div className="aurora-card border border-white/10 overflow-hidden">
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-400 mt-4">Loading sales ledger...</p>
          </div>
        ) : sales.length === 0 ? (
          <div className="p-16 text-center">
            <CreditCard className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-white">No Sales Transactions Logged</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Your database is clean! Move a pipeline deal to Won and click "Log Sale", or record a transaction directly.
            </p>
            {canAdd && (
              <button
                onClick={() => {
                  setEditingSale(null);
                  setModalOpen(true);
                }}
                className="aurora-btn mt-4 px-4 py-2 text-xs flex items-center gap-1.5 mx-auto"
              >
                <Plus className="w-4 h-4" /> Record First Transaction
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="aurora-table">
              <thead>
                <tr>
                  <th>Invoice / Deal</th>
                  <th>Recorded By</th>
                  <th>Amount</th>
                  <th>Payment Status</th>
                  <th>Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                {sales.map((s) => (
                  <tr key={s.id} className="hover:bg-white/[0.04] transition">
                    <td className="p-4">
                      <div className="font-semibold text-white">
                        {s.dealTitle || `Deal #${s.dealId || 'Direct'}`}
                      </div>
                      <div className="text-[11px] text-slate-400">Ref: INV-{s.id}</div>
                    </td>
                    <td className="p-4">
                      <span className="text-slate-300">{s.userName || 'System Auto'}</span>
                    </td>
                    <td className="p-4 font-bold text-white font-tabular text-sm">
                      ₹{(s.saleAmount || 0).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                        s.paymentStatus === 'PAID'
                          ? 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30'
                          : s.paymentStatus === 'PARTIAL'
                          ? 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30'
                          : 'bg-slate-700 text-slate-300'
                      }`}>
                        {s.paymentStatus || 'PAID'}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400">
                      {s.saleDate ? new Date(s.saleDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {canEdit && (
                          <button
                            onClick={() => handleEdit(s)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                            title="Edit sale"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => handleDelete(s.id)}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition"
                            title="Delete sale"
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
              onPageChange={(p) => loadSales(p)}
            />
          </div>
        )}
      </div>

      {modalOpen && (
        <SaleFormModal
          sale={editingSale}
          onClose={() => {
            setModalOpen(false);
            setEditingSale(null);
          }}
          onSuccess={() => loadSales(page)}
        />
      )}
    </div>
  );
}