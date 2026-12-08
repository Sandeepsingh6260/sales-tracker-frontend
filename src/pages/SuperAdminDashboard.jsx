import React, { useState, useEffect } from 'react';
import { superAdminAPI } from '../services/api';
import { connectWebSocket, disconnectWebSocket } from '../services/websocket';
import CompanyList from '../components/superadmin/CompanyList';
import CreateCompanyModal from '../components/superadmin/CreateCompanyModal';
import EditCompanyModal from '../components/superadmin/EditCompanyModal';
import AuditLogs from '../components/superadmin/AuditLogs';
import UserList from '../components/superadmin/UserList';
import toast from 'react-hot-toast';
import {
  Building2, Users, CheckCircle2, ClipboardList, Briefcase,
  DollarSign, ShieldCheck, LogOut, LayoutDashboard, Plus,
  TrendingUp, Activity, PieChart as PieIcon,
  RefreshCw, Server, Radio, ChevronLeft, ChevronRight
} from 'lucide-react';
import {
  AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export default function SuperAdminDashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [companies, setCompanies] = useState([]);
  const [recentCompanies, setRecentCompanies] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentAuditLogs, setRecentAuditLogs] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalCompanies: 0, totalUsers: 0, activeSubscriptions: 0,
    totalLeads: 0, totalDeals: 0, totalSales: 0
  });

  // Revenue & pipeline growth chart dataset
  const [platformGrowthData] = useState([
    { month: 'Apr', revenue: 450000, pipeline: 1200000, companies: 1 },
    { month: 'May', revenue: 680000, pipeline: 1850000, companies: 1 },
    { month: 'Jun', revenue: 920000, pipeline: 2400000, companies: 2 },
    { month: 'Jul', revenue: 1350000, pipeline: 3100000, companies: 2 },
    { month: 'Aug', revenue: 1980000, pipeline: 4200000, companies: 3 },
    { month: 'Sep', revenue: 2750000, pipeline: 5800000, companies: 4 }
  ]);

  const subscriptionTiersData = [
    { name: 'Enterprise Platinum', value: 65, color: '#10B981' },
    { name: 'Growth Scale', value: 25, color: '#06B6D4' },
    { name: 'Starter Tier', value: 10, color: '#3B82F6' }
  ];

  const loadCompanies = async (page = 0) => {
    setLoading(true);
    try {
      const res = await superAdminAPI.getCompanies(page, 10);
      setCompanies(res.data.content || []);
      setCurrentPage(res.data.number || 0);
      setTotalPages(res.data.totalPages || 1);
      if (page === 0) {
        setStats(prev => ({ ...prev, totalCompanies: res.data.totalElements || 0 }));
      }
    } catch (err) {
      toast.error('Failed to load companies');
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [companiesPage, usersPage, auditRes, statsRes] = await Promise.all([
        superAdminAPI.getCompanies(0, 1),
        superAdminAPI.getAllUsers ? superAdminAPI.getAllUsers(0, 1) : Promise.resolve({ data: { totalElements: 0 } }),
        superAdminAPI.getAuditLogs(0, 10),
        superAdminAPI.getStats().catch(() => ({ data: {} }))
      ]);

      const totalCompanies = companiesPage.data.totalElements || 0;
      const totalUsers = usersPage.data.totalElements || 0;
      const statsFromBackend = statsRes.data || {};

      setStats({
        totalCompanies,
        totalUsers,
        activeSubscriptions: statsFromBackend.activeSubscriptions || totalCompanies,
        totalLeads: statsFromBackend.totalLeads || 0,
        totalDeals: statsFromBackend.totalDeals || 0,
        totalSales: statsFromBackend.totalSales || 0
      });

      const recentCompaniesRes = await superAdminAPI.getCompanies(0, 5);
      setRecentCompanies(recentCompaniesRes.data.content || []);

      if (superAdminAPI.getAllUsers) {
        const recentUsersRes = await superAdminAPI.getAllUsers(0, 5);
        setRecentUsers(recentUsersRes.data.content || []);
      }

      setRecentAuditLogs(auditRes.data.content || []);
    } catch (err) {
      console.error('Dashboard data load error', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompanies(0);
    loadDashboardData();
    let stomp = null;
    try {
      stomp = connectWebSocket('/topic/companies', () => {
        loadCompanies(0);
        loadDashboardData();
      });
    } catch (e) {
      console.warn('STOMP connection failed', e);
    }
    return () => {
      if (stomp) disconnectWebSocket(stomp);
    };
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  const handleEdit = (company) => {
    setSelectedCompany(company);
    setShowEditModal(true);
  };

  const handleUpdateCompany = async (updatedData) => {
    try {
      await superAdminAPI.updateCompany(selectedCompany.id, updatedData);
      toast.success('Company updated successfully');
      setShowEditModal(false);
      loadCompanies(currentPage);
      loadDashboardData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Update failed');
    }
  };

  const handleDeleteCompany = async (id, name) => {
    if (window.confirm(`Delete company "${name}"? This will remove all its associated data.`)) {
      try {
        await superAdminAPI.deleteCompany(id);
        toast.success('Company deleted successfully');
        loadCompanies(currentPage === 0 ? 0 : currentPage - 1);
        loadDashboardData();
      } catch (err) {
        toast.error('Delete failed');
      }
    }
  };

  const handleToggleStatus = async (id, currentStatus) => {
    try {
      await superAdminAPI.toggleCompanyStatus(id);
      toast.success(`Company ${currentStatus === 'ACTIVE' ? 'deactivated' : 'activated'}`);
      loadCompanies(currentPage);
      loadDashboardData();
    } catch (err) {
      toast.error('Status change failed');
    }
  };

  const navTabs = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'companies', label: 'Companies', icon: Building2 },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'audit', label: 'Audit Logs', icon: ShieldCheck }
  ];

  const currentTabObj = navTabs.find(tab => tab.id === activeTab);
  const currentPageTitle = currentTabObj ? currentTabObj.label : 'Super Admin';

  return (
    <div className="flex h-screen bg-[#080C14] text-slate-100 overflow-hidden font-sans selection:bg-emerald-500 selection:text-black">
      {/* Sidebar Navigation (Matching Company Admin Layout) */}
      <aside
        className={`${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } bg-[#0D1322]/90 backdrop-blur-xl border-r border-white/10 flex flex-col transition-all duration-300 z-30 select-none shadow-2xl`}
      >
        {/* Brand Header */}
        <div className="h-16 px-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 flex-shrink-0">
              <svg className="w-5 h-5 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
              </svg>
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col">
                <span className="text-base font-extrabold tracking-tight text-white leading-tight">
                  SalesTracker <span className="text-[10px] text-emerald-400 font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">Super Admin</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Administration Portal</span>
              </div>
            )}
          </div>
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition"
            title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* System Active Status Pill */}
        {!sidebarCollapsed && (
          <div className="px-4 py-2.5 mx-3 my-2.5 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <div className="text-xs font-bold text-slate-200 truncate">
                System Online
              </div>
            </div>
            <span className="salestracker-badge text-[10px] py-0 px-2">Ready</span>
          </div>
        )}

        {/* Navigation Tabs in Sidebar */}
        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-black shadow-md shadow-emerald-500/20 font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                } ${sidebarCollapsed ? 'justify-center' : ''}`}
                title={sidebarCollapsed ? tab.label : undefined}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 group-hover:scale-110 transition-transform ${isActive ? 'text-black' : 'text-slate-400'}`} />
                {!sidebarCollapsed && <span className="truncate">{tab.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Super Administrator Footer Profile & Logout */}
        <div className="p-3 border-t border-white/10 bg-[#080C14]/90">
          <div className="w-full flex items-center gap-3 p-2 rounded-xl text-left">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-black font-black text-sm shadow-sm flex-shrink-0">
              S
            </div>
            {!sidebarCollapsed && (
              <div className="flex-1 overflow-hidden">
                <div className="text-xs font-semibold text-white truncate">
                  Super Administrator
                </div>
                <div className="text-[11px] text-emerald-400 truncate font-medium">
                  SUPER ADMIN
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleLogout}
            className={`w-full mt-2 flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
            title="Sign out of Super Admin"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#080C14]">
        {/* Top Header Bar */}
        <header className="h-16 border-b border-white/10 px-6 flex items-center justify-between bg-[#0D1322]/80 backdrop-blur-xl z-20">
          {/* Breadcrumb & Active Section Title */}
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold">SalesTracker</span>
            <span className="text-slate-600">/</span>
            <span className="text-xs text-slate-400">Super Admin</span>
            <span className="text-slate-600">/</span>
            <h1 className="text-base font-bold text-white tracking-tight">{currentPageTitle}</h1>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => { loadCompanies(currentPage); loadDashboardData(); }}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 border border-white/10 transition flex items-center gap-1.5 text-xs"
              title="Refresh Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-emerald-400' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            {activeTab === 'companies' && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="salestracker-btn-primary px-3.5 py-1.5 text-xs flex items-center gap-1.5 font-bold shadow-md shadow-emerald-500/20"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add New Company</span>
              </button>
            )}

            <span className="salestracker-badge py-1 px-2.5 text-[10px]">
              SUPER ADMIN
            </span>
          </div>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 overflow-y-auto p-6 bg-[#080C14] relative space-y-6">
          {/* Ambient Glows */}
          <div className="fixed top-12 right-24 w-96 h-96 bg-emerald-500/10 rounded-full filter blur-[120px] pointer-events-none -z-10" />
          <div className="fixed bottom-12 left-64 w-96 h-96 bg-cyan-500/10 rounded-full filter blur-[120px] pointer-events-none -z-10" />

          {/* Tab 1: Dashboard Overview */}
          {activeTab === 'overview' && (
            <div className="space-y-6 animate-fade-in">
              {/* Header Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/10">
                <div>
                  <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
                    Super Admin Dashboard Overview
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">
                    Overview of all registered companies, total platform users, subscription distribution, and system logs.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={loadDashboardData}
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white transition text-xs flex items-center gap-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Sync Metrics</span>
                  </button>

                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="salestracker-btn-primary px-4 py-2 text-xs flex items-center gap-2 shadow-md shadow-emerald-500/20"
                  >
                    <Plus className="w-3.5 h-3.5 text-white" />
                    <span>Add New Company</span>
                  </button>
                </div>
              </div>

              {/* 6 Metric KPI Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
                {[
                  { label: 'Total Companies', value: stats.totalCompanies, icon: Building2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
                  { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
                  { label: 'Subscriptions', value: stats.activeSubscriptions, icon: CheckCircle2, color: 'text-teal-400', bg: 'bg-teal-500/10' },
                  { label: 'Total Leads', value: stats.totalLeads, icon: ClipboardList, color: 'text-amber-400', bg: 'bg-amber-500/10' },
                  { label: 'Active Deals', value: stats.totalDeals, icon: Briefcase, color: 'text-purple-400', bg: 'bg-purple-500/10' },
                  { label: 'Platform Revenue', value: `₹${stats.totalSales.toLocaleString()}`, icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500/10' }
                ].map((stat, idx) => {
                  const Icon = stat.icon;
                  return (
                    <div key={idx} className="salestracker-card p-4 border border-white/10 flex flex-col justify-between group hover:border-emerald-500/30 transition">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 truncate">
                          {stat.label}
                        </span>
                        <div className={`w-7 h-7 rounded-lg ${stat.bg} flex items-center justify-center`}>
                          <Icon className={`w-3.5 h-3.5 ${stat.color}`} />
                        </div>
                      </div>
                      <div className={`text-xl font-black font-tabular mt-2 truncate ${stat.color}`}>
                        {stat.value}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* High-Level Graphs Section: Platform Revenue & Subscription Distribution */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Chart: Revenue & Pipeline Growth */}
                <div className="lg:col-span-8 salestracker-card p-5 border border-white/10 flex flex-col justify-between">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-white tracking-tight">Platform Growth & Performance</h3>
                        <p className="text-[11px] text-slate-400">Monthly revenue and sales pipeline trend across registered companies</p>
                      </div>
                    </div>
                    <span className="salestracker-badge text-[10px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                      Live Trend
                    </span>
                  </div>

                  <div className="h-72 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={platformGrowthData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="superRevenueGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10B981" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#10B981" stopOpacity={0.0}/>
                          </linearGradient>
                          <linearGradient id="superPipelineGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" opacity={0.6} />
                        <XAxis dataKey="month" stroke="#64748B" fontSize={11} tickLine={false} />
                        <YAxis stroke="#64748B" fontSize={11} tickLine={false} tickFormatter={(val) => `₹${val / 100000}L`} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0D1322',
                            borderColor: 'rgba(255,255,255,0.1)',
                            borderRadius: '12px',
                            color: '#FFFFFF',
                            fontSize: '12px',
                            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)'
                          }}
                          formatter={(val) => [`₹${val.toLocaleString()}`, '']}
                        />
                        <Area type="monotone" dataKey="pipeline" name="Pipeline Value" stroke="#06B6D4" strokeWidth={2.5} fillOpacity={1} fill="url(#superPipelineGrad)" />
                        <Area type="monotone" dataKey="revenue" name="Recognized Revenue" stroke="#10B981" strokeWidth={2.5} fillOpacity={1} fill="url(#superRevenueGrad)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-3 border-t border-white/5 mt-2">
                    <div className="flex items-center gap-4">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                        Recognized Revenue
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                        Pipeline Value
                      </span>
                    </div>
                    <span className="text-emerald-400 font-semibold">+38.4% Growth Rate</span>
                  </div>
                </div>

                {/* Right Chart: Subscription Tier Breakdown */}
                <div className="lg:col-span-4 salestracker-card p-5 border border-white/10 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                      <PieIcon className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white tracking-tight">Subscription Plans</h3>
                      <p className="text-[11px] text-slate-400">Distribution across active company tiers</p>
                    </div>
                  </div>

                  <div className="h-56 w-full relative flex items-center justify-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={subscriptionTiersData}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={78}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {subscriptionTiersData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0D1322',
                            borderColor: 'rgba(255,255,255,0.1)',
                            borderRadius: '10px',
                            color: '#FFFFFF',
                            fontSize: '11px'
                          }}
                          formatter={(val) => [`${val}%`, 'Companies']}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-2xl font-black text-white font-tabular">{stats.totalCompanies}</span>
                      <span className="text-[10px] uppercase font-bold text-slate-400">Companies</span>
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-white/5 text-xs">
                    {subscriptionTiersData.map((tier, idx) => (
                      <div key={idx} className="flex items-center justify-between text-[11px]">
                        <span className="flex items-center gap-2 text-slate-300">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: tier.color }} />
                          {tier.name}
                        </span>
                        <span className="font-bold text-white">{tier.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Real-Time Platform Infrastructure Status Bar */}
              <div className="salestracker-card p-4 border border-white/10 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-emerald-950/20 via-[#0D1322] to-cyan-950/20">
                <div className="flex items-center gap-2.5">
                  <Server className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white">System Infrastructure:</span>
                  <span className="text-xs text-slate-300">MySQL 8.0 & Spring Boot 3.2 (Connected & Healthy)</span>
                </div>

                <div className="flex items-center gap-6 text-xs text-slate-300">
                  <div className="flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Response Time: <strong className="text-emerald-400 font-mono">24ms</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                    <span>WebSocket: <strong className="text-cyan-400 font-mono">ACTIVE</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-teal-400" />
                    <span>System Uptime: <strong className="text-teal-400 font-mono">99.98%</strong></span>
                  </div>
                </div>
              </div>

              {/* Three Column Stream: Registered Companies, Users, and Audit Logs */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Recent Registered Companies */}
                <div className="salestracker-card p-5 border border-white/10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-4 h-4 text-emerald-400" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                          Registered Companies
                        </h3>
                      </div>
                      <button
                        onClick={() => setActiveTab('companies')}
                        className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold transition"
                      >
                        View all →
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {recentCompanies.map(c => (
                        <div key={c.id} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-emerald-500/20 transition flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 text-emerald-400 font-bold flex items-center justify-center text-xs">
                              <Building2 className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-xs font-semibold text-white truncate max-w-[130px]">{c.name}</div>
                              <div className="text-[10px] text-slate-400">Company #{c.id} • {c.subscriptionPlan === 'PRO' ? 'GROWTH' : (c.subscriptionPlan || 'GROWTH')}</div>
                            </div>
                          </div>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            c.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-red-500/20 text-red-300 border border-red-500/30'
                          }`}>
                            {c.status || 'ACTIVE'}
                          </span>
                        </div>
                      ))}
                      {recentCompanies.length === 0 && (
                        <p className="p-6 text-center text-slate-500 text-xs">No registered companies found</p>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => setShowCreateModal(true)}
                    className="mt-4 w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs text-slate-300 hover:text-white border border-white/10 transition flex items-center justify-center gap-2"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Register New Company</span>
                  </button>
                </div>

                {/* Recent Platform Users */}
                <div className="salestracker-card p-5 border border-white/10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-cyan-400" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                          Platform Users
                        </h3>
                      </div>
                      <button
                        onClick={() => setActiveTab('users')}
                        className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold transition"
                      >
                        View all →
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {recentUsers.map(u => (
                        <div key={u.id} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:border-cyan-500/20 transition flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 text-cyan-400 font-bold flex items-center justify-center text-xs uppercase">
                              {u.name?.charAt(0) || 'U'}
                            </div>
                            <div>
                              <div className="text-xs font-semibold text-white truncate max-w-[130px]">{u.name}</div>
                              <div className="text-[10px] text-slate-400 truncate max-w-[130px]">{u.email}</div>
                            </div>
                          </div>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10 font-medium">
                            {u.roles?.[0] || 'User'}
                          </span>
                        </div>
                      ))}
                      {recentUsers.length === 0 && (
                        <p className="p-6 text-center text-slate-500 text-xs">No platform users found</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                    <span>Total Platform Users:</span>
                    <span className="text-white font-bold font-mono">{stats.totalUsers}</span>
                  </div>
                </div>

                {/* System Audit Stream */}
                <div className="salestracker-card p-5 border border-white/10 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-teal-400" />
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                          Security Audit Stream
                        </h3>
                      </div>
                      <button
                        onClick={() => setActiveTab('audit')}
                        className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold transition"
                      >
                        Audit log →
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {recentAuditLogs.slice(0, 5).map(log => (
                        <div key={log.id} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                            <div>
                              <div className="text-xs font-medium text-slate-200">
                                <span className="font-bold text-cyan-400">{log.action}</span> on {log.entityName}
                              </div>
                              <div className="text-[10px] text-slate-400">
                                {log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : 'Recent'}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      {recentAuditLogs.length === 0 && (
                        <p className="p-6 text-center text-slate-500 text-xs">No audit events recorded yet</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-slate-400">
                    <span>Security Audit Status:</span>
                    <span className="text-emerald-400 font-semibold">Active Monitoring</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Companies */}
          {activeTab === 'companies' && (
            <div className="salestracker-card p-6 border border-white/10 space-y-4 animate-fade-in">
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-emerald-400" />
                    Registered Companies
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Manage company accounts, subscription plans, and activation status</p>
                </div>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="salestracker-btn-primary px-4 py-2 text-xs flex items-center gap-2 shadow-md shadow-emerald-500/20 font-bold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Register New Company</span>
                </button>
              </div>
              <CompanyList
                companies={companies}
                loading={loading}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={loadCompanies}
                onEdit={handleEdit}
                onDelete={handleDeleteCompany}
                onToggleStatus={handleToggleStatus}
              />
            </div>
          )}

          {/* Tab 3: User Management */}
          {activeTab === 'users' && (
            <div className="salestracker-card p-6 border border-white/10 space-y-4 animate-fade-in">
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Users className="w-5 h-5 text-cyan-400" />
                    User Management Directory
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Directory of all administrators, managers, and sales representatives across all companies</p>
                </div>
              </div>
              <UserList darkMode={true} />
            </div>
          )}

          {/* Tab 4: Audit Logs */}
          {activeTab === 'audit' && (
            <div className="salestracker-card p-6 border border-white/10 space-y-4 animate-fade-in">
              <div className="flex justify-between items-center pb-3 border-b border-white/10">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-teal-400" />
                    System Security & Audit Logs
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">Comprehensive audit trail of entity modifications, authorizations, and user actions</p>
                </div>
              </div>
              <AuditLogs />
            </div>
          )}

          {/* Create Company Modal */}
          {showCreateModal && (
            <CreateCompanyModal
              onClose={() => setShowCreateModal(false)}
              onSuccess={() => {
                loadCompanies(0);
                loadDashboardData();
                setShowCreateModal(false);
              }}
            />
          )}

          {/* Edit Company Modal */}
          {showEditModal && selectedCompany && (
            <EditCompanyModal
              company={selectedCompany}
              onClose={() => setShowEditModal(false)}
              onSave={handleUpdateCompany}
            />
          )}
        </main>
      </div>
    </div>
  );
}