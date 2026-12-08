import React, { useState, useEffect } from 'react';
import { History, Shield, RefreshCw, Search, Clock, User, Terminal } from 'lucide-react';
import { api } from '@/lib/api';

export function AuditLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const data = await api.reports.getAuditLogs();
      setLogs(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredLogs = logs.filter(log => {
    if (search && !log.action.toLowerCase().includes(search.toLowerCase()) && !log.details.toLowerCase().includes(search.toLowerCase()) && !log.user_email.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1f293d] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase text-white flex items-center gap-2">
            <History className="h-6 w-6 text-[#faae33]" /> COMPLIANCE & SECURITY AUDIT LOGS
          </h1>
          <p className="text-xs md:text-sm text-[#94a3b8]">
            Immutable chronological record of authentication events, analysis jobs, AI agent tool executions, and administrative approvals.
          </p>
        </div>
        <button
          onClick={loadLogs}
          className="px-3 py-1.5 rounded-lg bg-[#111827] border border-[#1f293d] hover:border-[#334155] text-xs text-[#94a3b8] hover:text-white flex items-center gap-1.5 transition-colors self-start sm:self-auto"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Log Stream
        </button>
      </div>

      <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-4">
        <div className="relative">
          <Search className="h-4 w-4 text-[#64748b] absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by action, email, or resource details..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#faae33]"
          />
        </div>
      </div>

      <div className="bg-[#111827] border border-[#1f293d] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-[#1e293b]/50 text-[#94a3b8] uppercase text-[10px] border-b border-[#1f293d]">
              <tr>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Operator</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Resource</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">Origin IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f293d]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-[#64748b]">
                    No audit records found.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#1a2333] transition-colors">
                    <td className="py-3 px-4 text-[#64748b] text-[11px] whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-white font-bold">{log.user_email}</td>
                    <td className="py-3 px-4">
                      <span className="text-[#faae33] font-bold">{log.action}</span>
                    </td>
                    <td className="py-3 px-4 text-[#06b6d4]">{log.resource_type}</td>
                    <td className="py-3 px-4 text-[#94a3b8] max-w-md truncate">{log.details}</td>
                    <td className="py-3 px-4 text-[#64748b]">{log.ip_address}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
