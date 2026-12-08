import React, { useState, useEffect } from 'react';
import {
  Database, Shield, AlertTriangle, Search, Plus, Filter,
  CheckCircle, XCircle, RefreshCw, Globe, Hash, Server, Tag
} from 'lucide-react';
import { api } from '@/lib/api';

export function ThreatIntelligence() {
  const [indicators, setIndicators] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // New Indicator Form
  const [newType, setNewType] = useState('domain');
  const [newValue, setNewValue] = useState('');
  const [newSeverity, setNewSeverity] = useState('High');
  const [newNotes, setNewNotes] = useState('');
  const [newTags, setNewTags] = useState('c2,malware');

  useEffect(() => {
    loadIndicators();
  }, [typeFilter]);

  const loadIndicators = async () => {
    setLoading(true);
    try {
      const data = await api.security.getIndicators({
        indicator_type: typeFilter || undefined,
        query: search || undefined
      });
      setIndicators(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleBlock = async (id: string) => {
    try {
      await api.security.toggleBlockIndicator(id);
      loadIndicators();
    } catch (err: any) {
      alert(err.message || 'Failed to toggle block status');
    }
  };

  const handleAddIndicator = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newValue.trim()) return;

    try {
      await api.security.createIndicator({
        indicator_type: newType,
        value: newValue.trim(),
        severity: newSeverity,
        notes: newNotes,
        tags: newTags
      });
      setShowAddModal(false);
      setNewValue('');
      setNewNotes('');
      loadIndicators();
    } catch (err: any) {
      alert(err.message || 'Failed to add indicator');
    }
  };

  const filteredIndicators = indicators.filter(ind => {
    if (search && !ind.value.toLowerCase().includes(search.toLowerCase()) && !ind.tags.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1f293d] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase text-white flex items-center gap-2">
            <Database className="h-6 w-6 text-[#faae33]" /> THREAT INTELLIGENCE & INDICATOR REPOSITORY
          </h1>
          <p className="text-xs md:text-sm text-[#94a3b8]">
            Curated organizational indicators of compromise (IOCs), domains, hashes, and perimeter sinkhole rules.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-pill-primary text-xs py-2 px-4 flex items-center gap-1.5 whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" /> Add Indicator
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 text-[#64748b] absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search domain, IP, or hash..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#faae33]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-xs font-mono text-white outline-none focus:border-[#faae33]"
          >
            <option value="">All Types (IP / Domain / Hash)</option>
            <option value="domain">Domain</option>
            <option value="ip">IP Address</option>
            <option value="sha256">SHA-256 Hash</option>
          </select>

          <button
            onClick={loadIndicators}
            className="p-2 rounded-lg bg-[#1e293b] text-[#94a3b8] hover:text-white"
            title="Refresh"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Indicators List */}
      <div className="bg-[#111827] border border-[#1f293d] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#1e293b]/50 text-[#94a3b8] font-mono uppercase text-[10px] border-b border-[#1f293d]">
              <tr>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Indicator Value</th>
                <th className="py-3 px-4">Severity</th>
                <th className="py-3 px-4">Tags</th>
                <th className="py-3 px-4">Perimeter Defense</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f293d]">
              {filteredIndicators.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-xs text-[#64748b]">
                    No threat indicators found.
                  </td>
                </tr>
              ) : (
                filteredIndicators.map((ind) => (
                  <tr key={ind.id} className="hover:bg-[#1a2333] transition-colors">
                    <td className="py-3 px-4 font-mono uppercase font-bold text-[#faae33] text-[11px]">
                      {ind.indicator_type}
                    </td>
                    <td className="py-3 px-4 font-mono text-white max-w-sm truncate">
                      {ind.value}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                          ind.severity === 'Critical'
                            ? 'bg-[#ef4444]/20 text-[#ef4444]'
                            : ind.severity === 'High'
                            ? 'bg-[#f97316]/20 text-[#f97316]'
                            : 'bg-[#eab308]/20 text-[#eab308]'
                        }`}
                      >
                        {ind.severity}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#94a3b8] font-mono text-[11px]">
                      {ind.tags || '—'}
                    </td>
                    <td className="py-3 px-4">
                      {ind.is_blocked ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono font-bold text-[#ef4444] bg-[#ef4444]/15 px-2 py-0.5 rounded">
                          <XCircle className="h-3 w-3" /> SINKHOLE BLOCKED
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#10b981] bg-[#10b981]/15 px-2 py-0.5 rounded">
                          <CheckCircle className="h-3 w-3" /> PASSIVE AUDIT
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleToggleBlock(ind.id)}
                        className={`text-xs px-2.5 py-1 rounded font-mono font-bold transition-colors ${
                          ind.is_blocked
                            ? 'bg-[#1e293b] text-[#94a3b8] hover:text-white'
                            : 'bg-[#ef4444]/20 text-[#ef4444] hover:bg-[#ef4444]/30'
                        }`}
                      >
                        {ind.is_blocked ? 'Unblock' : 'Block in Sandbox'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Indicator Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#1f293d] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h2 className="text-base font-bold text-white uppercase flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#faae33]" /> Add Threat Intelligence IOC
            </h2>

            <form onSubmit={handleAddIndicator} className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">Indicator Type</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none"
                >
                  <option value="domain">Domain Name</option>
                  <option value="ip">IPv4 / IPv6 Address</option>
                  <option value="sha256">SHA-256 Hash</option>
                  <option value="url">Target URL</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">Value</label>
                <input
                  type="text"
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  placeholder="e.g. evil-phish-domain.xyz"
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">Severity</label>
                <select
                  value={newSeverity}
                  onChange={(e) => setNewSeverity(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none"
                >
                  <option value="Critical">Critical</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={newTags}
                  onChange={(e) => setNewTags(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">Analyst Notes</label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#1f293d]">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-mono text-[#94a3b8] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-pill-primary text-xs py-2 px-5 font-mono font-bold"
                >
                  Save Indicator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
