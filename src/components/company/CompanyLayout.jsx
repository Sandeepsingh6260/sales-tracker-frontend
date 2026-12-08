import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { connectWebSocket, disconnectWebSocket } from '../../services/websocket';
import CommandPalette from '../common/CommandPalette';
import NotificationDrawer from '../common/NotificationDrawer';
import ProfileEdit from './ProfileEdit';
import {
  BarChart3, Target, Briefcase, DollarSign,
  TrendingUp, FileText, Users, Bell, Search,
  LogOut, ChevronLeft, ChevronRight
} from 'lucide-react';

export default function CompanyLayout() {
  const { user, logout, hasPermission, isCompanyAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const roles = user?.roles || [];

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const [notifications, setNotifications] = useState([
    {
      id: 1,
      title: 'SalesTracker Revenue Engine Active',
      message: 'Workspace synchronized with real-time pipeline velocity and executive telemetry.',
      category: 'SYSTEM',
      time: 'Just now',
      read: false,
    },
    {
      id: 2,
      title: 'CRM Unified Pipeline Ready',
      message: 'Draggable contact fields & state machines are live for active deals.',
      category: 'DEALS',
      time: '12m ago',
      read: false,
    }
  ]);

  // Handle Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowCommandPalette(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Realtime WebSocket notification listener
  useEffect(() => {
    let stomp = null;
    try {
      stomp = connectWebSocket('/topic/notifications', (msg) => {
        try {
          const data = JSON.parse(msg.body);
          setNotifications(prev => [
            {
              id: Date.now(),
              title: data.title || 'Live Alert',
              message: data.message || 'Update received',
              category: data.category || 'SYSTEM',
              time: 'Just now',
              read: false,
            },
            ...prev
          ]);
        } catch (e) {
          console.error('Error parsing notification message', e);
        }
      });
    } catch (err) {
      console.warn('STOMP connection not available, fallback to local state', err);
    }
    return () => {
      if (stomp) disconnectWebSocket(stomp);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/company/dashboard', label: 'Analytics Engine', icon: BarChart3, show: true },
    { path: '/company/leads', label: 'Inbound Prospects', icon: Target, show: hasPermission('LEAD_VIEW') },
    { path: '/company/deals', label: 'CRM Unified Pipeline', icon: Briefcase, show: hasPermission('DEAL_VIEW') },
    { path: '/company/sales', label: 'Billing Gateway', icon: DollarSign, show: hasPermission('SALE_VIEW') },
    { path: '/company/targets', label: 'Quota Matrices', icon: TrendingUp, show: hasPermission('TARGET_VIEW') },
    { path: '/company/reports', label: 'Reporting & Ledger', icon: FileText, show: hasPermission('REPORT_VIEW') },
    { path: '/company/users', label: 'Team Directory', icon: Users, show: hasPermission('USER_VIEW') || isCompanyAdmin },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const handleMarkRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const currentPath = location.pathname;
  const currentNav = navItems.find(item => item.path === currentPath);
  const pageTitle = currentNav ? currentNav.label : 'SalesTracker';

  return (
    <div className="flex h-screen bg-[#080C14] text-slate-100 overflow-hidden font-sans selection:bg-emerald-500 selection:text-black">
      {/* Sleek Dark Sidebar with Emerald Accent */}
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
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            {!sidebarCollapsed && (
              <div className="flex flex-col">
                <span className="text-base font-extrabold tracking-tight text-white leading-tight">
                  SalesTracker <span className="text-[10px] text-emerald-400 font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">Cloud</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Enterprise Workspace</span>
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

        {/* Workspace Active Status Pill */}
        {!sidebarCollapsed && (
          <div className="px-4 py-2.5 mx-3 my-2.5 rounded-2xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <div className="text-xs font-bold text-slate-200 truncate">
                Telemetry Active
              </div>
            </div>
            <span className="salestracker-badge text-[10px] py-0 px-2">Ready</span>
          </div>
        )}

        {/* Navigation Links */}
        <nav className="flex-1 py-3 px-2 space-y-1 overflow-y-auto">
          {navItems.filter(item => item.show).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group ${
                    isActive
                      ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-black shadow-md shadow-emerald-500/20 font-bold'
                      : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
                  } ${sidebarCollapsed ? 'justify-center' : ''}`
                }
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon className="w-4 h-4 flex-shrink-0 group-hover:scale-110 transition-transform" />
                {!sidebarCollapsed && (
                  <span className="truncate">{item.label}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-3 border-t border-white/10 bg-[#080C14]/90">
          <button
            onClick={() => setShowProfileModal(true)}
            className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 transition text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-black font-black text-sm shadow-sm flex-shrink-0">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            {!sidebarCollapsed && (
              <div className="flex-1 overflow-hidden">
                <div className="text-xs font-semibold text-white truncate">
                  {user?.name || 'Authorized Member'}
                </div>
                <div className="text-[11px] text-emerald-400 truncate font-medium">
                  {roles[0]?.replace('_', ' ') || 'Member'}
                </div>
              </div>
            )}
          </button>

          <button
            onClick={handleLogout}
            className={`w-full mt-2 flex items-center gap-2 px-3 py-2 text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition ${
              sidebarCollapsed ? 'justify-center' : ''
            }`}
            title="Sign out of SalesTracker"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Canvas */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#080C14]">
        {/* Top Header Bar */}
        <header className="h-16 border-b border-white/10 px-6 flex items-center justify-between bg-[#0D1322]/80 backdrop-blur-xl z-20">
          {/* Breadcrumb & Title */}
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase tracking-widest text-emerald-400 font-bold">SalesTracker</span>
            <span className="text-slate-600">/</span>
            <h1 className="text-base font-bold text-white tracking-tight">{pageTitle}</h1>
          </div>

          {/* Quick Search & Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowCommandPalette(true)}
              className="hidden md:flex items-center gap-3 px-3.5 py-1.5 bg-[#080C14] hover:bg-black border border-white/10 rounded-xl text-xs text-slate-400 hover:text-slate-200 transition shadow-inner"
            >
              <Search className="w-3.5 h-3.5 text-slate-500" />
              <span>Search or Cmd+K...</span>
              <kbd className="px-1.5 py-0.5 bg-white/10 border border-white/10 rounded text-[10px] text-slate-300 font-tabular">
                Ctrl + K
              </kbd>
            </button>

            {/* Notification Bell */}
            <button
              onClick={() => setShowNotifications(true)}
              className="relative p-2 rounded-xl text-slate-300 hover:text-white hover:bg-white/5 transition border border-transparent hover:border-white/10"
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-emerald-500 text-[10px] font-bold text-black rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            <span className="salestracker-badge">
              {roles[0]?.replace('_', ' ') || 'ACTIVE'}
            </span>
          </div>
        </header>

        {/* Scrollable Work Area */}
        <main className="flex-1 overflow-y-auto p-6 bg-[#080C14] relative">
          {/* Ambient Gradient Glows */}
          <div className="fixed top-12 right-24 w-96 h-96 bg-emerald-500/10 rounded-full filter blur-[120px] pointer-events-none -z-10" />
          <div className="fixed bottom-12 left-64 w-96 h-96 bg-cyan-500/10 rounded-full filter blur-[120px] pointer-events-none -z-10" />
          
          <Outlet />
        </main>
      </div>

      <CommandPalette
        isOpen={showCommandPalette}
        onClose={() => setShowCommandPalette(false)}
        onQuickAction={(action) => {
          if (action === 'NEW_LEAD') navigate('/company/leads?action=create');
          if (action === 'NEW_DEAL') navigate('/company/deals?action=create');
          if (action === 'NEW_USER') navigate('/company/users?action=create');
        }}
      />

      <NotificationDrawer
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={notifications}
        onMarkAllRead={handleMarkAllRead}
        onMarkRead={handleMarkRead}
      />

      {showProfileModal && <ProfileEdit onClose={() => setShowProfileModal(false)} />}
    </div>
  );
}