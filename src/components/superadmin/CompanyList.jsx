import React from 'react';
import { Edit3, Trash2, Building2 } from 'lucide-react';

export default function CompanyList({ companies, loading, currentPage, totalPages, onPageChange, onEdit, onDelete, onToggleStatus }) {
  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-400 mt-3">Loading companies...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#080C14]/50">
        <table className="min-w-full divide-y divide-white/10">
          <thead className="bg-[#0D1322]">
            <tr>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Company ID</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Company Name</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Subscription Plan</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Status</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Created Date</th>
              <th className="px-5 py-3.5 text-right text-xs font-bold text-slate-400 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {companies.map(company => (
              <tr key={company.id} className="hover:bg-white/[0.02] transition">
                <td className="px-5 py-4 text-xs font-mono text-slate-400">#{company.id}</td>
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white">{company.name}</div>
                      <div className="text-[10px] text-slate-400">Registered Company</div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-4">
                  <span className={`px-2.5 py-1 text-[11px] font-bold rounded-full border ${
                    company.subscriptionPlan === 'ENTERPRISE'
                      ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                      : company.subscriptionPlan === 'GROWTH' || company.subscriptionPlan === 'PRO'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                  }`}>
                    {company.subscriptionPlan === 'PRO' ? 'GROWTH' : (company.subscriptionPlan || 'GROWTH')}
                  </span>
                </td>
                <td className="px-5 py-4">
                  <span className={`px-2.5 py-1 text-[11px] font-bold rounded-full border inline-flex items-center gap-1.5 ${
                    company.status === 'ACTIVE'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                      : 'bg-red-500/15 text-red-300 border-red-500/30'
                  }`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${company.status === 'ACTIVE' ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    {company.status || 'ACTIVE'}
                  </span>
                </td>
                <td className="px-5 py-4 text-xs text-slate-400 font-mono">
                  {company.createdAt ? new Date(company.createdAt).toLocaleDateString() : 'Active'}
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex items-center justify-end gap-3">
                    {/* Status Toggle */}
                    <button
                      onClick={() => onToggleStatus(company.id, company.status)}
                      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
                        company.status === 'ACTIVE' ? 'bg-emerald-600' : 'bg-slate-700'
                      }`}
                      title={company.status === 'ACTIVE' ? 'Deactivate company' : 'Activate company'}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                          company.status === 'ACTIVE' ? 'translate-x-4' : 'translate-x-1'
                        }`}
                      />
                    </button>

                    {/* Edit */}
                    <button 
                      onClick={() => onEdit(company)} 
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-cyan-500/20 text-slate-400 hover:text-cyan-300 transition" 
                      title="Edit Company Details"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    
                    {/* Delete */}
                    <button 
                      onClick={() => onDelete(company.id, company.name)} 
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition" 
                      title="Delete Company"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {companies.length === 0 && (
              <tr>
                <td colSpan="6" className="text-center py-12 text-slate-500 text-xs">
                  No companies found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-between items-center px-1">
        <span className="text-xs text-slate-400">
          Page <strong className="text-white">{currentPage + 1}</strong> of <strong className="text-white">{totalPages || 1}</strong>
        </span>
        <div className="flex items-center gap-2">
          <button 
            disabled={currentPage === 0} 
            onClick={() => onPageChange(currentPage - 1)} 
            className="px-3.5 py-1.5 bg-[#0D1322] hover:bg-white/10 text-xs text-slate-300 hover:text-white rounded-xl border border-white/10 disabled:opacity-40 transition"
          >
            ← Previous
          </button>
          <button 
            disabled={currentPage + 1 >= totalPages} 
            onClick={() => onPageChange(currentPage + 1)} 
            className="px-3.5 py-1.5 bg-[#0D1322] hover:bg-white/10 text-xs text-slate-300 hover:text-white rounded-xl border border-white/10 disabled:opacity-40 transition"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}