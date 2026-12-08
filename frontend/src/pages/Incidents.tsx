import React, { useState, useEffect } from 'react';
import {
  AlertTriangle, CheckCircle, Clock, Plus, Filter, MessageSquare,
  RefreshCw, User, Tag, ChevronRight, ShieldAlert
} from 'lucide-react';
import { api } from '@/lib/api';

export function Incidents() {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<any | null>(null);
  const [notes, setNotes] = useState<any[]>([]);
  const [newNote, setNewNote] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Create form
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newSeverity, setNewSeverity] = useState('High');
  const [newCategory, setNewCategory] = useState('Phishing & Initial Access');

  useEffect(() => {
    loadIncidents();
  }, [statusFilter]);

  useEffect(() => {
    if (selectedIncident) {
      loadNotes(selectedIncident.id);
    }
  }, [selectedIncident]);

  const loadIncidents = async () => {
    setLoading(true);
    try {
      const data = await api.incidents.listIncidents({
        status: statusFilter || undefined
      });
      setIncidents(data || []);
      if (data && data.length > 0 && !selectedIncident) {
        setSelectedIncident(data[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadNotes = async (id: string) => {
    try {
      const notesData = await api.incidents.getNotes(id);
      setNotes(notesData || []);
    } catch (err) {
      console.error(err);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!selectedIncident) return;
    try {
      const updated = await api.incidents.updateIncident(selectedIncident.id, {
        status: newStatus
      });
      setSelectedIncident(updated);
      loadIncidents();
    } catch (err: any) {
      alert(err.message || 'Failed to update status');
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !selectedIncident) return;
    try {
      await api.incidents.addNote(selectedIncident.id, newNote.trim());
      setNewNote('');
      loadNotes(selectedIncident.id);
      // Reload incident to get updated timeline
      const updated = await api.incidents.getIncident(selectedIncident.id);
      setSelectedIncident(updated);
      loadIncidents();
    } catch (err: any) {
      alert(err.message || 'Failed to add note');
    }
  };

  const handleCreateIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      const created = await api.incidents.createIncident({
        title: newTitle.trim(),
        description: newDesc.trim(),
        severity: newSeverity,
        threat_category: newCategory
      });
      setShowCreateModal(false);
      setNewTitle('');
      setNewDesc('');
      setSelectedIncident(created);
      loadIncidents();
    } catch (err: any) {
      alert(err.message || 'Failed to create incident');
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1f293d] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase text-white flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-[#ef4444]" /> INCIDENT TRIAGE & CASE MANAGEMENT
          </h1>
          <p className="text-xs md:text-sm text-[#94a3b8]">
            Collaborative security operations center (SOC) case triage, evidence correlation, and analyst notes.
          </p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-pill-primary text-xs py-2 px-4 flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus className="h-4 w-4" /> Create Incident Case
        </button>
      </div>

      {/* Main Two-Column Incident Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Incident List */}
        <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-mono uppercase text-[#94a3b8] font-bold">
              Incidents ({incidents.length})
            </h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-2 py-1 rounded bg-[#0b0f19] border border-[#1f293d] text-xs font-mono text-white outline-none"
            >
              <option value="">All Statuses</option>
              <option value="New">New</option>
              <option value="Investigating">Investigating</option>
              <option value="Contained">Contained</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          <div className="space-y-2 max-h-[650px] overflow-y-auto">
            {incidents.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#64748b]">No incidents matching filter.</div>
            ) : (
              incidents.map((inc) => (
                <div
                  key={inc.id}
                  onClick={() => setSelectedIncident(inc)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedIncident?.id === inc.id
                      ? 'bg-[#1e293b] border-[#faae33] text-white shadow-md'
                      : 'bg-[#0b0f19] border-[#1f293d] text-[#94a3b8] hover:border-[#334155]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`text-[9px] px-1.5 py-0.5 rounded font-mono font-bold uppercase ${
                        inc.severity === 'Critical'
                          ? 'bg-[#ef4444]/20 text-[#ef4444]'
                          : inc.severity === 'High'
                          ? 'bg-[#f97316]/20 text-[#f97316]'
                          : 'bg-[#eab308]/20 text-[#eab308]'
                      }`}
                    >
                      {inc.severity}
                    </span>
                    <span className="text-[10px] font-mono text-[#64748b]">
                      {inc.status}
                    </span>
                  </div>
                  <div className="font-bold text-xs truncate text-white">{inc.title}</div>
                  <div className="text-[11px] text-[#64748b] truncate mt-1">{inc.threat_category}</div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Selected Incident Detail View */}
        <div className="lg:col-span-2 space-y-6">
          {selectedIncident ? (
            <>
              {/* Header Card */}
              <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1f293d] pb-4">
                  <div>
                    <span className="text-[10px] font-mono text-[#faae33] uppercase font-bold">
                      Case #{selectedIncident.id.substring(0, 8)} | Category: {selectedIncident.threat_category}
                    </span>
                    <h2 className="text-lg font-black text-white uppercase mt-0.5">
                      {selectedIncident.title}
                    </h2>
                  </div>

                  {/* Status Dropdown */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-[#94a3b8]">Status:</span>
                    <select
                      value={selectedIncident.status}
                      onChange={(e) => handleStatusChange(e.target.value)}
                      className="px-3 py-1.5 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-xs font-mono text-[#faae33] font-bold outline-none"
                    >
                      <option value="New">New</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Contained">Contained</option>
                      <option value="Resolved">Resolved</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </div>
                </div>

                <div className="text-xs text-[#94a3b8] leading-relaxed">
                  {selectedIncident.description || 'No description provided.'}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs font-mono pt-3 border-t border-[#1f293d]">
                  <div>
                    <span className="text-[#64748b]">Assigned Analyst:</span>
                    <div className="text-white font-bold">{selectedIncident.assigned_to}</div>
                  </div>
                  <div>
                    <span className="text-[#64748b]">Created At:</span>
                    <div className="text-white">{new Date(selectedIncident.created_at).toLocaleString()}</div>
                  </div>
                  <div>
                    <span className="text-[#64748b]">Severity Impact:</span>
                    <div className="text-[#ef4444] font-bold">{selectedIncident.severity}</div>
                  </div>
                </div>
              </div>

              {/* Chronological Timeline */}
              <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Clock className="h-4 w-4 text-[#06b6d4]" /> Incident Event Timeline
                </h3>

                <div className="space-y-3">
                  {(() => {
                    let timeline = [];
                    try {
                      timeline = JSON.parse(selectedIncident.timeline || '[]');
                    } catch {
                      timeline = [];
                    }

                    if (timeline.length === 0) {
                      return <div className="text-xs text-[#64748b]">No timeline events recorded yet.</div>;
                    }

                    return timeline.map((event: any, idx: number) => (
                      <div key={idx} className="flex gap-3 text-xs">
                        <div className="h-2 w-2 rounded-full bg-[#faae33] mt-1.5 shrink-0" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white">{event.author || 'System'}</span>
                            <span className="text-[10px] font-mono text-[#64748b]">
                              {new Date(event.timestamp).toLocaleTimeString()}
                            </span>
                          </div>
                          <p className="text-[#94a3b8] mt-0.5">{event.action}</p>
                        </div>
                      </div>
                    ));
                  })()}
                </div>
              </div>

              {/* Analyst Investigation Notes */}
              <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6 space-y-4">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-[#10b981]" /> Analyst Investigation Notes
                </h3>

                <div className="space-y-2">
                  {notes.length === 0 ? (
                    <div className="text-xs text-[#64748b] py-2">No notes added to this incident yet.</div>
                  ) : (
                    notes.map((n) => (
                      <div key={n.id} className="p-3 bg-[#0b0f19] rounded-lg border border-[#1f293d] space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="font-bold text-[#faae33]">{n.author_name}</span>
                          <span className="text-[#64748b]">{new Date(n.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-[#f8fafc]">{n.note}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddNote} className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add an analyst finding or remediation update..."
                    className="flex-1 px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#faae33]"
                  />
                  <button
                    type="submit"
                    className="btn-pill-primary text-xs py-2 px-4 whitespace-nowrap"
                  >
                    Post Note
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-12 text-center text-xs text-[#64748b]">
              Select an incident case from the left panel to review telemetry and findings.
            </div>
          )}
        </div>
      </div>

      {/* Create Incident Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111827] border border-[#1f293d] rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h2 className="text-base font-bold text-white uppercase flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#faae33]" /> Create Security Incident Case
            </h2>

            <form onSubmit={handleCreateIncident} className="space-y-3">
              <div>
                <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Unauthorized C2 Beacon Detected"
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">Threat Category</label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none"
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
                <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">Description</label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe initial symptoms, affected hosts, or compromised indicators..."
                  className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#1f293d]">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-lg text-xs font-mono text-[#94a3b8] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-pill-primary text-xs py-2 px-5 font-mono font-bold"
                >
                  Create Incident
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
