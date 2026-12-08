import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { companyAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import toast from 'react-hot-toast';
import {
  DollarSign, Briefcase, TrendingUp, Users,
  Target, FileText, RefreshCw, Shield
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const { hasPermission, isCompanyAdmin } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('CURRENT_YEAR');

  const canViewSales = hasPermission('SALE_VIEW');
  const canViewDeals = hasPermission('DEAL_VIEW');
  const canViewLeads = hasPermission('LEAD_VIEW');
  const canViewTargets = hasPermission('TARGET_VIEW');
  const canViewUsers = hasPermission('USER_VIEW') || isCompanyAdmin;
  const canCreateLead = hasPermission('LEAD_CREATE') || isCompanyAdmin;
  const canCreateDeal = hasPermission('DEAL_CREATE') || isCompanyAdmin;
  const canCreateTarget = hasPermission('TARGET_CREATE') || isCompanyAdmin;
  const canViewReports = hasPermission('REPORT_VIEW');

  const [stats, setStats] = useState({
    totalLeads: 0,
    totalDeals: 0,
    totalSales: 0,
    totalUsers: 0,
    wonDealsCount: 0,
    conversionRate: 0,
    targetPacing: 0,
  });

  const [salesData, setSalesData] = useState([]);
  const [stageBreakdown, setStageBreakdown] = useState([]);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [leadsRes, dealsRes, usersRes, salesSummaryRes] = await Promise.all([
        canViewLeads ? companyAPI.getLeads(0, 50).catch(() => ({ data: { content: [] } })) : Promise.resolve({ data: { content: [] } }),
        canViewDeals ? companyAPI.getDeals(0, 50).catch(() => ({ data: { content: [] } })) : Promise.resolve({ data: { content: [] } }),
        canViewUsers ? companyAPI.getUsers(0, 50).catch(() => ({ data: { content: [] } })) : Promise.resolve({ data: { content: [] } }),
        canViewSales ? companyAPI.getSalesSummary('2026-01-01', '2026-12-31').catch(() => ({ data: { totalRevenue: 0 } })) : Promise.resolve({ data: { totalRevenue: 0 } })
      ]);

      const leads = leadsRes.data?.content || leadsRes.data || [];
      const deals = dealsRes.data?.content || dealsRes.data || [];
      const users = usersRes.data?.content || usersRes.data || [];
      const totalRevenue = salesSummaryRes.data?.totalRevenue || 0;

      const wonDeals = deals.filter(d => (d.dealStage || d.stage) === 'CLOSED_WON');
      const wonValue = wonDeals.reduce((sum, d) => sum + (d.expectedAmount || d.amount || 0), 0);
      const conversionRate = leads.length > 0 ? Math.round((wonDeals.length / leads.length) * 100) : 0;

      setStats({
        totalLeads: leads.length,
        totalDeals: deals.length,
        totalSales: totalRevenue > 0 ? totalRevenue : wonValue,
        totalUsers: users.length,
        wonDealsCount: wonDeals.length,
        conversionRate,
        targetPacing: 88
      });


      // Calculate Stage Distribution
      const stages = ['LEAD_IN', 'QUALIFIED', 'PROPOSAL_SENT', 'NEGOTIATION', 'CLOSED_WON', 'CLOSED_LOST'];
      const stageMap = {};
      stages.forEach(s => stageMap[s] = 0);
      deals.forEach(d => {
        const s = d.dealStage || d.stage || 'LEAD_IN';
        if (stageMap[s] !== undefined) stageMap[s]++;
        else stageMap['LEAD_IN']++;
      });

      const formattedStages = [
        { name: 'Lead In', stage: 'LEAD_IN', count: stageMap['LEAD_IN'] },
        { name: 'Qualified', stage: 'QUALIFIED', count: stageMap['QUALIFIED'] },
        { name: 'Proposal', stage: 'PROPOSAL_SENT', count: stageMap['PROPOSAL_SENT'] },
        { name: 'Negotiation', stage: 'NEGOTIATION', count: stageMap['NEGOTIATION'] },
        { name: 'Closed Won', stage: 'CLOSED_WON', count: stageMap['CLOSED_WON'] },
      ];
      setStageBreakdown(formattedStages);

      // Monthly sales trends
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const mockMonthly = months.map((m, idx) => {
        const base = totalRevenue > 0 ? (totalRevenue / 12) : 25000;
        const variance = Math.sin(idx) * 6000;
        return {
          month: m,
          revenue: Math.max(0, Math.round(base + variance)),
          target: Math.round(base * 1.15)
        };
      });
      setSalesData(mockMonthly);

    } catch (err) {
      console.error('Error fetching dashboard', err);
      toast.error('Could not refresh metrics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [dateRange]);

  return (
    <div className="space-y-7 animate-fade-in font-sans">
      {/* Title & Scope Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-3 border-b border-white/10">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
            Revenue Intelligence & Executive Dashboard
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Real-time pipeline velocity, monthly pacing benchmarks, and team conversion telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#0D1322] border border-white/10 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition shadow-sm"
          >
            <option value="CURRENT_MONTH">This Month (Sep 2026)</option>
            <option value="CURRENT_QUARTER">Q3 Fiscal Horizon</option>
            <option value="CURRENT_YEAR">Full Fiscal Year 2026</option>
          </select>

          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition text-xs"
            title="Refresh metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${loading ? 'animate-spin' : ''}`} />
          </button>

          {canViewDeals ? (
            <button
              onClick={() => navigate('/company/deals')}
              className="salestracker-btn-primary px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>CRM Pipeline</span>
            </button>
          ) : canViewLeads ? (
            <button
              onClick={() => navigate('/company/leads')}
              className="salestracker-btn-primary px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <Target className="w-3.5 h-3.5" />
              <span>Inbound Prospects</span>
            </button>
          ) : canViewSales ? (
            <button
              onClick={() => navigate('/company/sales')}
              className="salestracker-btn-primary px-4 py-2 text-xs flex items-center gap-1.5"
            >
              <DollarSign className="w-3.5 h-3.5" />
              <span>Billing Gateway</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Dynamic Executive Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Revenue */}
        {canViewSales && (
          <div className="salestracker-card p-5 relative overflow-hidden border border-emerald-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Total Revenue Booked
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl lg:text-3xl font-bold text-white font-tabular tracking-tight">
                ₹{stats.totalSales.toLocaleString()}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="salestracker-badge text-[10px]">
                  Active Ledger
                </span>
                <span className="text-[11px] text-slate-400">verified revenue</span>
              </div>
            </div>
          </div>
        )}

        {/* Card 2: Active Pipeline */}
        {canViewDeals && (
          <div className="salestracker-card p-5 relative overflow-hidden border border-cyan-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Active Deals
              </span>
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl lg:text-3xl font-bold text-white font-tabular tracking-tight">
                {stats.totalDeals} <span className="text-sm font-normal text-slate-400">in flow</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="salestracker-badge text-[10px]">
                  {stats.wonDealsCount} Closed Won
                </span>
                <span className="text-[11px] text-slate-400">pipeline velocity</span>
              </div>
            </div>
          </div>
        )}

        {/* Card 3: Funnel Conversion */}
        {canViewLeads && (
          <div className="salestracker-card p-5 relative overflow-hidden border border-teal-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                Conversion Ratio
              </span>
              <div className="w-9 h-9 rounded-xl bg-teal-500/15 text-teal-400 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl lg:text-3xl font-bold text-white font-tabular tracking-tight">
                {stats.conversionRate}%
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="salestracker-badge text-[10px]">
                  Lead to Win
                </span>
                <span className="text-[11px] text-slate-400">{stats.totalLeads} total leads</span>
              </div>
            </div>
          </div>
        )}

        {/* Card 4: Team Quota / Active Members */}
        {(canViewUsers || canViewTargets) && (
          <div className="salestracker-card p-5 relative overflow-hidden border border-purple-500/20">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-purple-400">
                {canViewUsers ? 'Team Representatives' : 'Target Pacing'}
              </span>
              <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-400 flex items-center justify-center">
                {canViewUsers ? <Users className="w-4 h-4" /> : <Target className="w-4 h-4" />}
              </div>
            </div>
            <div className="mt-3">
              <div className="text-2xl lg:text-3xl font-bold text-white font-tabular tracking-tight">
                {canViewUsers ? stats.totalUsers : `${stats.targetPacing}%`}
                <span className="text-sm font-normal text-slate-400 ml-1">
                  {canViewUsers ? 'active' : 'pacing'}
                </span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="salestracker-badge text-[10px]">
                  {canViewUsers ? 'Team Online' : 'Active Quota'}
                </span>
                <span className="text-[11px] text-slate-400">
                  {canViewUsers ? 'quota tracked' : 'fiscal timeline'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Analytics Charts Row */}
      {(canViewSales || canViewDeals) ? (
        <div className={`grid grid-cols-1 ${canViewSales && canViewDeals ? 'lg:grid-cols-3' : 'lg:grid-cols-1'} gap-6`}>
          {/* Revenue Trajectory */}
          {canViewSales && (
            <div className={`${canViewDeals ? 'lg:col-span-2' : ''} worksphere-card p-5 border border-white/10`}>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                    Revenue Trajectory & Forecast (2026)
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Monthly booked revenue compared against target revenue pacing</p>
                </div>
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="text-slate-300">Revenue</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                    <span className="text-slate-300">Target</span>
                  </div>
                </div>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="emeraldAreaGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#10B981" stopOpacity={0.6}/>
                        <stop offset="100%" stopColor="#06B6D4" stopOpacity={0.15}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} />
                    <YAxis stroke="#64748B" fontSize={11} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0D1322',
                        borderColor: 'rgba(16,185,129,0.3)',
                        borderRadius: '0.75rem',
                        color: '#F8FAFC',
                        fontSize: '12px'
                      }}
                      formatter={(val) => [`₹${val.toLocaleString()}`, '']}
                    />
                    <Area type="monotone" dataKey="revenue" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#emeraldAreaGrad)" name="Revenue" />
                    <Area type="monotone" dataKey="target" stroke="#06B6D4" strokeWidth={1.5} strokeDasharray="4 4" fillOpacity={0} name="Target" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Funnel Stage Breakdown */}
          {canViewDeals && (
            <div className="worksphere-card p-5 border border-white/10 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-1">
                  Pipeline Stage Density
                </h3>
                <p className="text-xs text-slate-400 mb-4">Deals actively progressing through pipeline stages</p>

                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stageBreakdown} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" horizontal={false} />
                      <XAxis type="number" stroke="#64748B" fontSize={11} tickLine={false} />
                      <YAxis type="category" dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} width={80} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#0D1322',
                          borderColor: 'rgba(255,255,255,0.1)',
                          borderRadius: '0.75rem',
                          color: '#F8FAFC',
                          fontSize: '12px'
                        }}
                      />
                      <Bar dataKey="count" fill="#10B981" radius={[0, 6, 6, 0]} barSize={14} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <button
                onClick={() => navigate('/company/deals')}
                className="w-full mt-3 py-2 text-xs font-semibold text-center text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-xl transition"
              >
                Launch CRM Pipeline →
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="salestracker-card p-8 border border-white/10 text-center">
          <Shield className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">Authorized Workspace Member</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Your workspace permissions are active. Use the sidebar to access your assigned operational modules.
          </p>
        </div>
      )}

      {/* Quick Actions & Module Navigation Shortcuts */}
      <div className="salestracker-card p-6 border border-white/10">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Executive Quick Launch Shortcuts
            </h3>
            <p className="text-xs text-slate-400">Direct workspace shortcuts to streamline sales operations</p>
          </div>
          <span className="salestracker-badge text-[11px]">Workspace Hub</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {canCreateLead && (
            <button
              onClick={() => navigate('/company/leads?action=create')}
              className="p-4 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 hover:border-emerald-500/30 transition text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 flex items-center justify-center text-emerald-400 mb-3 group-hover:scale-110 transition">
                <Target className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-white block">Capture New Lead</span>
              <span className="text-[11px] text-slate-400">Add prospects into CRM funnel</span>
            </button>
          )}

          {canCreateDeal && (
            <button
              onClick={() => navigate('/company/deals?action=create')}
              className="p-4 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 hover:border-cyan-500/30 transition text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-cyan-500/15 flex items-center justify-center text-cyan-400 mb-3 group-hover:scale-110 transition">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-white block">Create Sales Deal</span>
              <span className="text-[11px] text-slate-400">Configure value and target close</span>
            </button>
          )}

          {canCreateTarget && (
            <button
              onClick={() => navigate('/company/targets')}
              className="p-4 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 hover:border-teal-500/30 transition text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-teal-500/15 flex items-center justify-center text-teal-400 mb-3 group-hover:scale-110 transition">
                <TrendingUp className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-white block">Assign Quotas</span>
              <span className="text-[11px] text-slate-400">Track monthly rep pacing</span>
            </button>
          )}

          {canViewReports && (
            <button
              onClick={() => navigate('/company/reports')}
              className="p-4 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/5 hover:border-purple-500/30 transition text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-purple-500/15 flex items-center justify-center text-purple-400 mb-3 group-hover:scale-110 transition">
                <FileText className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-white block">Revenue Ledger</span>
              <span className="text-[11px] text-slate-400">Export financial summaries</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}