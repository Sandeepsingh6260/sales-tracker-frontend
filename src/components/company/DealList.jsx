import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { companyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import DealFormModal from './DealFormModal';
import SaleFormModal from './SaleFormModal';
import Pagination from '../common/Pagination';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutGrid, Table, Plus, RefreshCw, Briefcase, Trophy, Zap,
  Handshake, Calendar, DollarSign, Check, X, Edit3, Trash2
} from 'lucide-react';

export default function DealList() {
  const { hasPermission, isCompanyAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const canAdd = hasPermission('DEAL_CREATE') || isCompanyAdmin;
  const canEdit = hasPermission('DEAL_UPDATE') || isCompanyAdmin;
  const canDelete = hasPermission('DEAL_DELETE') || isCompanyAdmin;
  const canCreateSale = hasPermission('SALE_CREATE') || isCompanyAdmin;

  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('KANBAN'); // 'KANBAN' | 'TABLE'
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDeal, setEditingDeal] = useState(null);
  const [showSaleModal, setShowSaleModal] = useState(false);
  const [selectedDealForSale, setSelectedDealForSale] = useState(null);

  // Check URL query parameter to trigger deal creation modal
  useEffect(() => {
    if (searchParams.get('action') === 'create' && canAdd) {
      setEditingDeal(null);
      setModalOpen(true);
      setSearchParams({});
    }
  }, [searchParams, canAdd, setSearchParams]);

  const loadDeals = async (pageNum = 0) => {
    setLoading(true);
    try {
      const res = await companyAPI.getDeals(pageNum, 50);
      const content = res.data?.content || res.data || [];
      setDeals(content);
      setPage(res.data?.number || 0);
      setTotalPages(res.data?.totalPages || 1);
    } catch (err) {
      toast.error('Failed to load deals');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeals();
  }, []);

  const handleStageChange = async (id, newStage) => {
    try {
      await companyAPI.updateDealStage(id, newStage);
      toast.success(`Deal moved to ${newStage.replace('_', ' ')}`);
      loadDeals(page);
    } catch (err) {
      toast.error('Failed to change deal stage');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this deal?')) {
      try {
        await companyAPI.deleteDeal(id);
        toast.success('Deal deleted');
        loadDeals(page);
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  const handleEdit = (deal) => {
    setEditingDeal(deal);
    setModalOpen(true);
  };

  const handleCreateSaleClick = (deal) => {
    setSelectedDealForSale(deal);
    setShowSaleModal(true);
  };

  // Summary Metrics
  const totalPipelineValue = deals.reduce((sum, d) => sum + (d.expectedAmount || d.amount || 0), 0);
  const wonDealsValue = deals
    .filter(d => d.dealStage === 'CLOSED_WON')
    .reduce((sum, d) => sum + (d.expectedAmount || d.amount || 0), 0);

  // Kanban Pipeline Stages Configuration
  const stages = [
    {
      id: 'LEAD_IN',
      title: 'Lead In / Discovery',
      color: '#6366F1',
      bgGlow: 'bg-[#6366F1]/10',
      borderColor: 'border-[#6366F1]/30',
      badgeClass: 'text-[#6366F1] bg-[#6366F1]/20 border border-[#6366F1]/30'
    },
    {
      id: 'PROPOSAL',
      title: 'Proposal Sent',
      color: '#38BDF8',
      bgGlow: 'bg-[#38BDF8]/10',
      borderColor: 'border-[#38BDF8]/30',
      badgeClass: 'text-[#38BDF8] bg-[#38BDF8]/20 border border-[#38BDF8]/30'
    },
    {
      id: 'NEGOTIATION',
      title: 'Negotiation',
      color: '#F59E0B',
      bgGlow: 'bg-[#F59E0B]/10',
      borderColor: 'border-[#F59E0B]/30',
      badgeClass: 'text-[#F59E0B] bg-[#F59E0B]/20 border border-[#F59E0B]/30'
    },
    {
      id: 'CLOSED_WON',
      title: 'Closed Won',
      color: '#10B981',
      bgGlow: 'bg-[#10B981]/10',
      borderColor: 'border-[#10B981]/30',
      badgeClass: 'text-[#10B981] bg-[#10B981]/20 border border-[#10B981]/30'
    },
    {
      id: 'CLOSED_LOST',
      title: 'Closed Lost',
      color: '#EF4444',
      bgGlow: 'bg-[#EF4444]/10',
      borderColor: 'border-[#EF4444]/30',
      badgeClass: 'text-[#EF4444] bg-[#EF4444]/20 border border-[#EF4444]/30'
    }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="aurora-h2 text-2xl font-bold">
            CRM Unified Pipeline
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Draggable contact fields & state machines designed to elevate deal velocity
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* View Mode Toggle */}
          <div className="flex items-center p-1 bg-[#1E293B] border border-white/10 rounded-xl">
            <button
              onClick={() => setViewMode('KANBAN')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                viewMode === 'KANBAN'
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Kanban Board</span>
            </button>
            <button
              onClick={() => setViewMode('TABLE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                viewMode === 'TABLE'
                  ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Table className="w-3.5 h-3.5" />
              <span>Table View</span>
            </button>
          </div>

          <button
            onClick={() => loadDeals(page)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition text-xs flex items-center justify-center"
            title="Refresh deals"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {canAdd && (
            <button
              onClick={() => {
                setEditingDeal(null);
                setModalOpen(true);
              }}
              className="aurora-btn px-4 py-2 text-xs flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Deal</span>
            </button>
          )}
        </div>
      </div>

      {/* Pipeline Summary Bar with Aurora Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="aurora-card p-4 border border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xs text-slate-400 uppercase tracking-wider">Total Active Pipeline</div>
            <div className="text-xl font-bold text-white font-tabular mt-1">
              ₹{totalPipelineValue.toLocaleString()}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>

        <div className="aurora-card p-4 border border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xs text-pink-400 uppercase tracking-wider">Closed Won Revenue</div>
            <div className="text-xl font-bold text-pink-400 font-tabular mt-1">
              ₹{wonDealsValue.toLocaleString()}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Trophy className="w-5 h-5" />
          </div>
        </div>

        <div className="aurora-card p-4 border border-white/10 flex items-center justify-between">
          <div>
            <div className="text-xs text-[#06B6D4] uppercase tracking-wider">Deals in State Machine</div>
            <div className="text-xl font-bold text-[#06B6D4] font-tabular mt-1">
              {deals.length} deals
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Zap className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Loading state */}
      {loading ? (
        <div className="p-16 flex flex-col items-center justify-center">
          <div className="w-10 h-10 border-4 border-[#6366F1] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-400 mt-4">Syncing deals pipeline...</p>
        </div>
      ) : deals.length === 0 ? (
        <div className="glass-panel p-16 text-center border border-white/10">
          <Handshake className="w-12 h-12 text-slate-500 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-white">Deal Pipeline Empty</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            Database clean! Convert a qualified lead into a deal or add a new deal directly.
          </p>
          {canAdd && (
            <button
              onClick={() => {
                setEditingDeal(null);
                setModalOpen(true);
              }}
              className="mt-4 aurora-btn px-4 py-2 text-xs flex items-center gap-1.5 mx-auto"
            >
              <Plus className="w-4 h-4" /> Create First Deal
            </button>
          )}
        </div>
      ) : viewMode === 'KANBAN' ? (
        /* KANBAN BOARD VIEW */
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 overflow-x-auto pb-4">
          {stages.map((stage) => {
            const stageDeals = deals.filter(d => (d.dealStage || 'LEAD_IN') === stage.id);
            const stageTotal = stageDeals.reduce((sum, d) => sum + (d.expectedAmount || d.amount || 0), 0);

            return (
              <div
                key={stage.id}
                className="bg-[#0F172A]/70 border border-white/10 rounded-2xl p-3 flex flex-col min-w-[260px] h-[calc(100vh-320px)] min-h-[500px]"
              >
                {/* Stage Header */}
                <div className="pb-3 mb-3 border-b border-white/10 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: stage.color }} />
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider">{stage.title}</h3>
                    </div>
                    <div className="text-[11px] text-slate-400 font-tabular mt-0.5">
                      ₹{stageTotal.toLocaleString()} • {stageDeals.length} deals
                    </div>
                  </div>
                </div>

                {/* Deal Cards Container */}
                <div className="flex-1 overflow-y-auto space-y-3 pr-1">
                  {stageDeals.length === 0 ? (
                    <div className="h-32 border-2 border-dashed border-white/5 rounded-xl flex items-center justify-center text-slate-600 text-[11px]">
                      No active deals
                    </div>
                  ) : (
                    stageDeals.map((deal) => {
                      const isClosed = deal.dealStage === 'CLOSED_WON' || deal.dealStage === 'CLOSED_LOST';

                      return (
                        <div
                          key={deal.id}
                          className="p-3.5 rounded-xl bg-[#1E293B] border border-white/10 hover:border-white/20 shadow-md space-y-2.5 transition hover:translate-y-[-2px]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-white text-xs truncate">
                              {deal.leadName || `Deal #${deal.id}`}
                            </span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${stage.badgeClass}`}>
                              #{deal.id}
                            </span>
                          </div>

                          <div className="flex items-baseline justify-between">
                            <span className="text-lg font-extrabold text-white font-tabular tracking-tight">
                              ₹{(deal.expectedAmount || deal.amount || 0).toLocaleString()}
                            </span>
                          </div>

                          <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-white/5">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-slate-500" />
                              {deal.closingDate ? new Date(deal.closingDate).toLocaleDateString() : 'No date'}
                            </span>
                            <span className="text-slate-500">Lead #{deal.leadId || 'N/A'}</span>
                          </div>

                          {/* Action Bar inside Card */}
                          <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-1 flex-wrap">
                            {/* Fast stage advance buttons */}
                            {!isClosed && canEdit && (
                              <div className="flex items-center gap-1">
                                {deal.dealStage !== 'NEGOTIATION' && (
                                  <button
                                    onClick={() => handleStageChange(deal.id, 'NEGOTIATION')}
                                    className="px-2 py-1 bg-[#F59E0B]/20 hover:bg-[#F59E0B]/30 text-[#F59E0B] rounded-lg text-[10px] font-semibold transition"
                                    title="Advance to Negotiation"
                                  >
                                    → Negotiate
                                  </button>
                                )}
                                <button
                                  onClick={() => handleStageChange(deal.id, 'CLOSED_WON')}
                                  className="px-2 py-1 bg-[#10B981]/20 hover:bg-[#10B981]/30 text-[#10B981] rounded-lg text-[10px] font-semibold transition flex items-center gap-1"
                                  title="Mark Won"
                                >
                                  <Check className="w-3 h-3" /> Won
                                </button>
                                <button
                                  onClick={() => handleStageChange(deal.id, 'CLOSED_LOST')}
                                  className="px-1.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg text-[10px] transition"
                                  title="Mark Lost"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            )}

                            {/* Convert won deal to sale */}
                            {deal.dealStage === 'CLOSED_WON' && canCreateSale && (
                              <button
                                onClick={() => handleCreateSaleClick(deal)}
                                className="px-2 py-1 bg-gradient-to-r from-[#10B981] to-[#38BDF8] text-white rounded-lg text-[10px] font-bold shadow-sm transition flex items-center gap-1"
                              >
                                <DollarSign className="w-3 h-3" /> Log Sale
                              </button>
                            )}

                            {/* Edit / Delete */}
                            <div className="flex items-center gap-1 ml-auto">
                              {canEdit && (
                                <button
                                  onClick={() => handleEdit(deal)}
                                  className="p-1 text-slate-400 hover:text-white rounded transition text-xs"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {canDelete && (
                                <button
                                  onClick={() => handleDelete(deal.id)}
                                  className="p-1 text-red-400 hover:text-red-300 rounded transition text-xs"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="aurora-card border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="aurora-table">
              <thead>
                <tr>
                  <th>Deal ID</th>
                  <th>Expected Value</th>
                  <th>Stage</th>
                  <th>Target Close Date</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {deals.map(deal => (
                  <tr key={deal.id} className="hover:bg-white/[0.04] transition">
                    <td className="p-4 font-semibold text-white">Deal #{deal.id}</td>
                    <td className="p-4 font-bold text-white font-tabular">
                      ₹{(deal.expectedAmount || deal.amount || 0).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${
                        deal.dealStage === 'CLOSED_WON'
                          ? 'bg-[#10B981]/20 text-[#10B981] border border-[#10B981]/30'
                          : deal.dealStage === 'NEGOTIATION'
                          ? 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/30'
                          : deal.dealStage === 'CLOSED_LOST'
                          ? 'bg-[#EF4444]/20 text-[#EF4444] border border-[#EF4444]/30'
                          : 'bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/30'
                      }`}>
                        {deal.dealStage || 'PROPOSAL'}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400">
                      {deal.closingDate ? new Date(deal.closingDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {deal.dealStage === 'CLOSED_WON' && canCreateSale && (
                          <button
                            onClick={() => handleCreateSaleClick(deal)}
                            className="px-2 py-1 bg-gradient-to-r from-[#10B981] to-[#38BDF8] text-white rounded-lg text-xs font-semibold flex items-center gap-1"
                          >
                            <DollarSign className="w-3.5 h-3.5" /> Log Sale
                          </button>
                        )}
                        {canEdit && (
                          <button
                            onClick={() => handleEdit(deal)}
                            className="p-1 text-slate-300 hover:text-white"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => handleDelete(deal.id)}
                            className="p-1 text-red-400 hover:text-red-300"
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
          {totalPages > 1 && (
            <div className="p-4 border-t border-white/10 bg-[#0F172A]/50">
              <Pagination
                currentPage={page}
                totalPages={totalPages}
                onPageChange={(p) => loadDeals(p)}
              />
            </div>
          )}
        </div>
      )}

      {/* Deal Creation / Edit Modal */}
      {modalOpen && (
        <DealFormModal
          deal={editingDeal}
          onClose={() => setModalOpen(false)}
          onSuccess={() => loadDeals(page)}
        />
      )}

      {/* Sale Modal */}
      {showSaleModal && selectedDealForSale && (
        <SaleFormModal
          deal={selectedDealForSale}
          onClose={() => setShowSaleModal(false)}
          onSuccess={() => loadDeals(page)}
        />
      )}
    </div>
  );
}