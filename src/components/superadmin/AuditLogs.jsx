import React, { useState, useEffect } from 'react';
import { superAdminAPI } from '../../services/api';
import { Clock, Activity } from 'lucide-react';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  const loadLogs = async (pageNum) => {
    setLoading(true);
    try {
      const res = await superAdminAPI.getAuditLogs(pageNum, 15);
      setLogs(res.data.content || []);
      setPage(res.data.number || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs(0);
  }, []);

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-slate-400 mt-3">Loading security audit trail...</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#080C14]/50">
        <table className="min-w-full divide-y divide-white/10">
          <thead className="bg-[#0D1322]">
            <tr>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Timestamp</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">User ID</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Company</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Action Executed</th>
              <th className="px-5 py-3.5 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Target Entity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {logs.map((log) => (
              <tr key={log.id} className="hover:bg-white/[0.02] transition">
                <td className="px-5 py-4 whitespace-nowrap text-xs text-slate-400 font-mono flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{new Date(log.timestamp).toLocaleString()}</span>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-xs font-mono text-slate-300">
                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5">
                    User #{log.userId || 'N/A'}
                  </span>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-xs font-mono text-slate-300">
                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5">
                    Company #{log.companyId || 'SYS'}
                  </span>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-xs">
                  <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 inline-flex items-center gap-1.5">
                    <Activity className="w-3 h-3 text-cyan-400" />
                    {log.action}
                  </span>
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-xs text-white font-medium">
                  {log.entityName} <span className="text-slate-500 font-mono text-[11px]">(ID: {log.entityId})</span>
                </td>
              </tr>
            ))}
            {logs.length === 0 && (
              <tr>
                <td colSpan="5" className="text-center py-12 text-slate-500 text-xs">
                  No security audit events recorded
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="flex justify-between items-center px-1">
        <span className="text-xs text-slate-400">
          Page <strong className="text-white">{page + 1}</strong> of <strong className="text-white">{totalPages || 1}</strong>
        </span>
        <div className="flex items-center gap-2">
          <button 
            disabled={page === 0} 
            onClick={() => loadLogs(page - 1)} 
            className="px-3.5 py-1.5 bg-[#0D1322] hover:bg-white/10 text-xs text-slate-300 hover:text-white rounded-xl border border-white/10 disabled:opacity-40 transition"
          >
            ← Previous
          </button>
          <button 
            disabled={page + 1 >= totalPages} 
            onClick={() => loadLogs(page + 1)} 
            className="px-3.5 py-1.5 bg-[#0D1322] hover:bg-white/10 text-xs text-slate-300 hover:text-white rounded-xl border border-white/10 disabled:opacity-40 transition"
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
}