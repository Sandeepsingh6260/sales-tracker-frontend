import React, { useState } from 'react';
import { Bell, X, Briefcase, Target, Activity, CheckCheck } from 'lucide-react';

export default function NotificationDrawer({ isOpen, onClose, notifications = [], onMarkAllRead, onMarkRead }) {
  const [activeTab, setActiveTab] = useState('ALL');

  const filtered = notifications.filter(n => {
    if (activeTab === 'ALL') return true;
    return n.category === activeTab;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  if (!isOpen) return null;

  const renderCategoryIcon = (category) => {
    switch (category) {
      case 'DEALS':
        return <Briefcase className="w-4 h-4 text-indigo-400" />;
      case 'LEADS':
        return <Target className="w-4 h-4 text-emerald-400" />;
      default:
        return <Activity className="w-4 h-4 text-cyan-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0F172A] border-l border-white/10 shadow-2xl flex flex-col animate-slide-up">
          {/* Header */}
          <div className="p-5 border-b border-white/10 flex items-center justify-between bg-[#0B101E]">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white tracking-tight">System Notifications</h2>
                <p className="text-xs text-slate-400">
                  {unreadCount > 0 ? `${unreadCount} unread events` : 'All telemetry up to date'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <button
                  onClick={onMarkAllRead}
                  className="text-xs text-emerald-400 hover:text-emerald-300 font-medium px-2.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 transition flex items-center gap-1"
                >
                  <CheckCheck className="w-3 h-3" /> Mark all
                </button>
              )}
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/5 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex px-4 pt-3 pb-2 border-b border-white/10 gap-2 bg-[#0B101E]/60">
            {['ALL', 'DEALS', 'LEADS', 'SYSTEM'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                  activeTab === tab
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab === 'ALL' ? 'All Events' : tab.charAt(0) + tab.slice(1).toLowerCase()}
              </button>
            ))}
          </div>

          {/* Notification List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {filtered.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-400">
                <Bell className="w-10 h-10 text-slate-600 mb-3" />
                <p className="font-semibold text-slate-300 text-sm">No Notifications Found</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  Real-time events will populate when prospects register, status changes occur, or targets trigger.
                </p>
              </div>
            ) : (
              filtered.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onMarkRead && onMarkRead(item.id)}
                  className={`p-3.5 rounded-xl border transition cursor-pointer ${
                    item.read
                      ? 'bg-slate-800/40 border-white/5 text-slate-300'
                      : 'bg-gradient-to-r from-emerald-500/10 to-cyan-500/10 border-emerald-500/30 text-white shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-white/5 border border-white/10 mt-0.5">
                      {renderCategoryIcon(item.category)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                          {item.title}
                        </h4>
                        <span className="text-[10px] text-slate-500 font-tabular">{item.time}</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-1">{item.message}</p>
                    </div>
                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 mt-2 animate-pulse" />
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-white/10 text-center bg-[#0B101E]">
            <span className="text-[11px] text-slate-500">
              STOMP WebSocket Realtime Engine Active
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
