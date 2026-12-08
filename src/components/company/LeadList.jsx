import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { companyAPI } from '../../services/api';
import toast from 'react-hot-toast';
import LeadFormModal from './LeadFormModal';
import ConvertToDealModal from './ConvertToDealModal';
import Pagination from '../common/Pagination';
import { useAuth } from '../../context/AuthContext';
import { Plus, Search, RefreshCw, Target, ArrowUpRight, Edit3, Trash2 } from 'lucide-react';

export default function LeadList() {
  const { user, hasPermission, isCompanyAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const canAdd = hasPermission('LEAD_CREATE') || isCompanyAdmin;
  const canEdit = hasPermission('LEAD_UPDATE') || isCompanyAdmin;
  const canDelete = hasPermission('LEAD_DELETE') || isCompanyAdmin;
  const canConvertToDeal = hasPermission('DEAL_CREATE') || isCompanyAdmin;

  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sourceFilter, setSourceFilter] = useState('ALL');

  // Modals & Selections
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [selectedLeadForConversion, setSelectedLeadForConversion] = useState(null);
  const [selectedLeadIds, setSelectedLeadIds] = useState([]);

  // Check query parameter for auto-opening modal (e.g. from Command Palette)
  useEffect(() => {
    if (searchParams.get('action') === 'create' && canAdd) {
      setEditingLead(null);
      setModalOpen(true);
      setSearchParams({});
    }
  }, [searchParams, canAdd, setSearchParams]);

  const loadLeads = async (pageNum = 0) => {
    setLoading(true);
    try {
      const res = await companyAPI.getLeads(pageNum, 10);
      const content = res.data?.content || res.data || [];
      setLeads(content);
      setPage(res.data?.number || 0);
      setTotalPages(res.data?.totalPages || 1);
    } catch (err) {
      toast.error('Failed to load leads');
    } finally {
      setLoading(false);
    }
  };

  const loadUsersForAssignment = async () => {
    try {
      const res = await companyAPI.getUsers(0, 100);
      const content = res.data?.content || res.data || [];
      setUsersList(content);
    } catch (err) {
      console.error('Error loading users for assignment', err);
    }
  };

  useEffect(() => {
    loadLeads(0);
    loadUsersForAssignment();
  }, []);

  const handleDelete = async (id, name) => {
    if (!canDelete) return toast.error('You do not have permission to delete leads');
    if (window.confirm(`Are you sure you want to delete lead "${name}"?`)) {
      try {
        await companyAPI.deleteLead(id);
        toast.success('Lead removed');
        loadLeads(page);
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    if (!canEdit) return toast.error('You do not have permission to edit leads');
    try {
      await companyAPI.changeLeadStatus(id, newStatus);
      toast.success(`Status updated to ${newStatus}`);
      loadLeads(page);
    } catch (err) {
      toast.error('Status change failed');
    }
  };

  const handleAssignLead = async (leadId, userId) => {
    if (!canEdit) return toast.error('You do not have permission to assign leads');
    try {
      const leadToUpdate = leads.find(l => l.id === leadId);
      if (!leadToUpdate) return;
      const updatedLead = {
        name: leadToUpdate.name,
        email: leadToUpdate.email || '',
        phone: leadToUpdate.phone || '',
        source: leadToUpdate.source || '',
        assignedToId: userId ? Number(userId) : null
      };
      await companyAPI.updateLead(leadId, updatedLead);
      toast.success(userId ? 'Lead assigned to representative' : 'Lead unassigned');
      loadLeads(page);
    } catch (err) {
      toast.error('Assignment failed');
    }
  };

  const handleEdit = (lead) => {
    if (!canEdit) return toast.error('You do not have permission to edit leads');
    setEditingLead(lead);
    setModalOpen(true);
  };

  const handleConvertClick = (lead) => {
    if (!canConvertToDeal) return toast.error('You do not have permission to create deals');
    setSelectedLeadForConversion(lead);
    setShowConvertModal(true);
  };

  const handleConvertConfirm = async (dealData) => {
    try {
      // Ensure lead is QUALIFIED before creating deal as required by backend
      await companyAPI.changeLeadStatus(dealData.leadId, 'QUALIFIED');
      await companyAPI.createDeal({
        leadId: dealData.leadId,
        assignedToId: dealData.assignedToId || user.userId,
        expectedAmount: dealData.expectedAmount,
        closingDate: dealData.closingDate,
        dealStage: 'LEAD_IN'
      });
      toast.success('Successfully converted to deal!');
      setShowConvertModal(false);
      loadLeads(page);
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.error || 'Deal conversion failed');
    }
  };

  // Bulk actions
  const toggleSelectAll = () => {
    if (selectedLeadIds.length === filteredLeads.length) {
      setSelectedLeadIds([]);
    } else {
      setSelectedLeadIds(filteredLeads.map(l => l.id));
    }
  };

  const toggleSelectLead = (id) => {
    setSelectedLeadIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Filtering
  const filteredLeads = leads.filter(l => {
    const matchesSearch =
      l.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.phone?.includes(searchTerm);
    const matchesStatus = statusFilter === 'ALL' || l.status === statusFilter;
    const matchesSource = sourceFilter === 'ALL' || l.source === sourceFilter;
    return matchesSearch && matchesStatus && matchesSource;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Metric Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-white/10">
        <div>
          <h2 className="aurora-h2 text-2xl font-bold">
            CRM Inbound Prospects
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Capture, qualify, assign representatives, and convert prospects to active deals
          </p>
        </div>

        {canAdd && (
          <button
            onClick={() => {
              setEditingLead(null);
              setModalOpen(true);
            }}
            className="aurora-btn px-4 py-2 text-xs flex items-center gap-2 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Lead</span>
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="aurora-card p-4 flex flex-col md:flex-row items-center justify-between gap-4 border border-white/10">
        <div className="flex-1 w-full md:w-auto relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search leads by name, email, or contact number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-white placeholder-slate-400 text-xs focus:outline-none focus:border-[#6366F1] transition"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-xs text-slate-300 focus:outline-none focus:border-[#6366F1] transition"
          >
            <option value="ALL">All Lifecycle Stages</option>
            <option value="NEW">New Prospect</option>
            <option value="CONTACTED">In Discussion</option>
            <option value="QUALIFIED">Qualified Opportunity</option>
            <option value="LOST">Disqualified</option>
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-[#0F172A] border border-white/10 text-xs text-slate-300 focus:outline-none focus:border-[#6366F1] transition"
          >
            <option value="ALL">All Attribution Sources</option>
            <option value="WEBSITE">Website Inbound</option>
            <option value="COLD_CALL">Cold Outreach</option>
            <option value="REFERRAL">Partner Referral</option>
            <option value="CAMPAIGN">Marketing Campaign</option>
            <option value="OTHER">Direct / Other</option>
          </select>

          <button
            onClick={() => loadLeads(page)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition text-xs flex items-center justify-center"
            title="Refresh list"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Bulk Action Bar (when selected) */}
      {selectedLeadIds.length > 0 && (
        <div className="glass-panel p-3 bg-[#6366F1]/10 border border-[#6366F1]/30 flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2 text-xs text-white">
            <span className="font-bold">{selectedLeadIds.length}</span> leads selected
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                selectedLeadIds.forEach(id => handleStatusChange(id, 'QUALIFIED'));
                setSelectedLeadIds([]);
              }}
              className="px-3 py-1 bg-[#10B981]/20 hover:bg-[#10B981]/30 text-[#10B981] border border-[#10B981]/30 rounded-lg text-xs font-medium transition"
            >
              Mark Selected as Qualified
            </button>
            <button
              onClick={() => setSelectedLeadIds([])}
              className="px-2 py-1 text-slate-400 hover:text-white text-xs"
            >
              Deselect All
            </button>
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="aurora-card border border-white/10 overflow-hidden">
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-slate-400 mt-4">Loading lead records...</p>
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-16 text-center">
            <Target className="w-12 h-12 text-slate-500 mx-auto mb-3" />
            <h3 className="text-base font-semibold text-white">No Leads Found</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
              Your database is clean! Start capturing prospects or click below to create your first lead.
            </p>
            {canAdd && (
              <button
                onClick={() => {
                  setEditingLead(null);
                  setModalOpen(true);
                }}
                className="aurora-btn mt-4 px-4 py-2 text-xs"
              >
                + Register First Lead
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="aurora-table">
              <thead>
                <tr>
                  <th className="w-10">
                    <input
                      type="checkbox"
                      checked={selectedLeadIds.length === filteredLeads.length && filteredLeads.length > 0}
                      onChange={toggleSelectAll}
                      className="rounded bg-slate-900 border-white/20 text-emerald-500 focus:ring-0 cursor-pointer"
                    />
                  </th>
                  <th>Lead Contact</th>
                  <th>Channel</th>
                  <th>Status</th>
                  <th>Assigned Rep</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead) => {
                  const isSelected = selectedLeadIds.includes(lead.id);

                  return (
                    <tr
                      key={lead.id}
                      className={`hover:bg-white/[0.04] transition ${
                        isSelected ? 'bg-[#6366F1]/10' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="p-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectLead(lead.id)}
                          className="rounded bg-slate-900 border-white/20 text-[#6366F1] focus:ring-0 cursor-pointer"
                        />
                      </td>

                      {/* Contact Info */}
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-slate-800 to-slate-700 border border-white/10 flex items-center justify-center font-bold text-white text-xs flex-shrink-0">
                            {lead.name?.charAt(0).toUpperCase() || 'L'}
                          </div>
                          <div>
                            <div className="font-semibold text-white">{lead.name}</div>
                            <div className="text-[11px] text-slate-400">
                              {lead.email || lead.phone || 'No email provided'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Source */}
                      <td className="p-4">
                        <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-300 text-[11px]">
                          {lead.source || 'Website'}
                        </span>
                      </td>

                      {/* Status Dropdown */}
                      <td className="p-4">
                        <select
                          value={lead.status || 'NEW'}
                          onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                          disabled={!canEdit}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer outline-none border transition ${
                            lead.status === 'QUALIFIED'
                              ? 'bg-[#10B981]/20 text-[#10B981] border-[#10B981]/30'
                              : lead.status === 'CONTACTED'
                              ? 'bg-[#38BDF8]/20 text-[#38BDF8] border-[#38BDF8]/30'
                              : lead.status === 'LOST'
                              ? 'bg-[#EF4444]/20 text-[#EF4444] border-[#EF4444]/30'
                              : 'bg-slate-700 text-slate-200 border-slate-600'
                          }`}
                        >
                          <option value="NEW">NEW</option>
                          <option value="CONTACTED">CONTACTED</option>
                          <option value="QUALIFIED">QUALIFIED</option>
                          <option value="LOST">LOST</option>
                        </select>
                      </td>

                      {/* Assigned Rep */}
                      <td className="p-4">
                        <select
                          value={lead.assignedToId || ''}
                          onChange={(e) => handleAssignLead(lead.id, e.target.value)}
                          disabled={!canEdit}
                          className="px-2.5 py-1 rounded-lg bg-[#0F172A] border border-white/10 text-xs text-slate-300 outline-none cursor-pointer max-w-[150px] truncate"
                        >
                          <option value="">-- Unassigned --</option>
                          {usersList.map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.name}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {canConvertToDeal && (
                            <button
                              onClick={() => handleConvertClick(lead)}
                              className="px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-medium transition flex items-center gap-1.5"
                              title="Promote to deal pipeline"
                            >
                              <ArrowUpRight className="w-3.5 h-3.5" />
                              <span>Convert</span>
                            </button>
                          )}

                          {canEdit && (
                            <button
                              onClick={() => handleEdit(lead)}
                              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition"
                              title="Edit lead"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}

                          {canDelete && (
                            <button
                              onClick={() => handleDelete(lead.id, lead.name)}
                              className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition"
                              title="Delete lead"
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

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-white/10 bg-[#0F172A]/50">
            <Pagination
              currentPage={page}
              totalPages={totalPages}
              onPageChange={(p) => loadLeads(p)}
            />
          </div>
        )}
      </div>

      {/* Modal Components */}
      {modalOpen && (
        <LeadFormModal
          lead={editingLead}
          usersList={usersList}
          onClose={() => setModalOpen(false)}
          onSuccess={() => loadLeads(page)}
        />
      )}

      {showConvertModal && selectedLeadForConversion && (
        <ConvertToDealModal
          lead={selectedLeadForConversion}
          onClose={() => setShowConvertModal(false)}
          onConfirm={handleConvertConfirm}
        />
      )}
    </div>
  );
}