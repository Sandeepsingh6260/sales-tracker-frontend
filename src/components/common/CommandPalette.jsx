import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3, Target, Briefcase, DollarSign, TrendingUp,
  FileText, Users, Plus, Search, ArrowRight, UserPlus
} from 'lucide-react';

export default function CommandPalette({ isOpen, onClose, onQuickAction }) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  const commands = [
    { id: 'dash', title: 'Go to Dashboard', category: 'Navigation', icon: BarChart3, path: '/company/dashboard' },
    { id: 'leads', title: 'View Leads Workspace', category: 'Navigation', icon: Target, path: '/company/leads' },
    { id: 'deals', title: 'View Deals Pipeline (Kanban)', category: 'Navigation', icon: Briefcase, path: '/company/deals' },
    { id: 'sales', title: 'View Sales Ledger', category: 'Navigation', icon: DollarSign, path: '/company/sales' },
    { id: 'targets', title: 'View Sales Targets', category: 'Navigation', icon: TrendingUp, path: '/company/targets' },
    { id: 'reports', title: 'View Reports & Analytics', category: 'Navigation', icon: FileText, path: '/company/reports' },
    { id: 'users', title: 'Manage Team Members', category: 'Navigation', icon: Users, path: '/company/users' },
    { id: 'add-lead', title: 'Create New Lead', category: 'Actions', icon: Plus, action: 'NEW_LEAD' },
    { id: 'add-deal', title: 'Create New Deal', category: 'Actions', icon: Plus, action: 'NEW_DEAL' },
    { id: 'add-user', title: 'Add New Team Member', category: 'Actions', icon: UserPlus, action: 'NEW_USER' },
  ];

  const filteredCommands = commands.filter(cmd =>
    cmd.title.toLowerCase().includes(query.toLowerCase()) ||
    cmd.category.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % (filteredCommands.length || 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + (filteredCommands.length || 1)) % (filteredCommands.length || 1));
      } else if (e.key === 'Enter' && filteredCommands[selectedIndex]) {
        e.preventDefault();
        executeItem(filteredCommands[selectedIndex]);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, filteredCommands, selectedIndex]);

  const executeItem = (item) => {
    onClose();
    if (item.path) {
      navigate(item.path);
    } else if (item.action && onQuickAction) {
      onQuickAction(item.action);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/70 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div 
        className="w-full max-w-xl bg-[#0D1322] border border-white/10 rounded-2xl shadow-2xl overflow-hidden animate-slide-up shadow-emerald-500/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-3.5 border-b border-white/10 bg-[#080C14]">
          <Search className="text-emerald-400 w-5 h-5 mr-3 flex-shrink-0" />
          <input
            type="text"
            className="w-full bg-transparent border-0 text-white placeholder-slate-500 text-sm focus:ring-0 focus:outline-none"
            placeholder="Type a command or jump to screen (e.g. leads, deals, reports)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
          <kbd className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold text-slate-400 bg-white/5 border border-white/10 rounded-md">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              No matching commands or actions found
            </div>
          ) : (
            filteredCommands.map((cmd, idx) => {
              const Icon = cmd.icon;
              const isSelected = selectedIndex === idx;

              return (
                <div
                  key={cmd.id}
                  onClick={() => executeItem(cmd)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition ${
                    isSelected
                      ? 'bg-emerald-500 text-slate-950 font-medium'
                      : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-slate-950/20 text-slate-950' : 'bg-white/5 text-slate-400'}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold">{cmd.title}</div>
                      <div className={`text-[10px] ${isSelected ? 'text-slate-900 font-medium' : 'text-slate-500'}`}>
                        {cmd.category}
                      </div>
                    </div>
                  </div>
                  <span className={`text-[11px] flex items-center gap-1 ${isSelected ? 'text-slate-950 font-bold' : 'text-slate-500'}`}>
                    Jump <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              );
            })
          )}
        </div>

        <div className="px-4 py-2.5 bg-[#080C14] border-t border-white/10 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-2">
            <span>Navigation: <kbd className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded">↑</kbd> <kbd className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded">↓</kbd></span>
            <span>Select: <kbd className="px-1.5 py-0.5 bg-white/5 border border-white/10 rounded">↵</kbd></span>
          </div>
          <span>SalesTracker Command Hub</span>
        </div>
      </div>
    </div>
  );
}
