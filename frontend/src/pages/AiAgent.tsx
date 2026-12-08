import React, { useState, useEffect } from 'react';
import {
  Bot, Shield, AlertTriangle, CheckCircle, Clock, Check, X,
  ArrowRight, RefreshCw, Send, Lock, Globe, Terminal, FileText
} from 'lucide-react';
import { api } from '@/lib/api';
import { TextRoll } from '@/components/ui/skiper-ui';

export function AiAgent() {
  const [investigations, setInvestigations] = useState<any[]>([]);
  const [activeInvestigation, setActiveInvestigation] = useState<any | null>(null);
  const [taskPrompt, setTaskPrompt] = useState(
    'Correlate indicators across recent phishing emails and quarantined binaries to synthesize perimeter containment actions'
  );
  const [loading, setLoading] = useState(false);
  const [actionProcessing, setActionProcessing] = useState<string | null>(null);

  useEffect(() => {
    loadInvestigations();
  }, []);

  const loadInvestigations = async () => {
    try {
      const data = await api.agent.listInvestigations();
      setInvestigations(data || []);
      if (data && data.length > 0 && !activeInvestigation) {
        setActiveInvestigation(data[0]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLaunchInvestigation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskPrompt.trim()) return;

    setLoading(true);
    try {
      const newInv = await api.agent.createInvestigation({
        task_description: taskPrompt.trim()
      });
      setActiveInvestigation(newInv);
      await loadInvestigations();
    } catch (err: any) {
      alert(err.message || 'Investigation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveAction = async (actionId: string) => {
    setActionProcessing(actionId);
    try {
      await api.agent.approveAction(actionId);
      // Reload active investigation
      if (activeInvestigation) {
        const updated = await api.agent.getInvestigation(activeInvestigation.id);
        setActiveInvestigation(updated);
      }
      await loadInvestigations();
    } catch (err: any) {
      alert(err.message || 'Action approval failed');
    } finally {
      setActionProcessing(null);
    }
  };

  const handleRejectAction = async (actionId: string) => {
    setActionProcessing(actionId);
    try {
      await api.agent.rejectAction(actionId);
      if (activeInvestigation) {
        const updated = await api.agent.getInvestigation(activeInvestigation.id);
        setActiveInvestigation(updated);
      }
      await loadInvestigations();
    } catch (err: any) {
      alert(err.message || 'Action rejection failed');
    } finally {
      setActionProcessing(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1f293d] pb-4">
        <h1 className="text-2xl font-black uppercase text-white flex items-center gap-2">
          <Bot className="h-6 w-6 text-[#faae33]" /> <TextRoll>AI SECURITY AGENT & DEFENSIVE OPERATIONS</TextRoll>
        </h1>
        <p className="text-xs md:text-sm text-[#94a3b8]">
          Controlled autonomous cybersecurity agent. Correlates telemetry, synthesizes plain-language hypotheses, and enforces human approval for high-impact blocking or account modifications.
        </p>
      </div>

      {/* Task Dispatcher */}
      <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-5">
        <form onSubmit={handleLaunchInvestigation} className="space-y-3">
          <label className="block text-xs font-mono uppercase text-[#faae33] font-bold">
            Dispatch Investigation Task to AI Security Agent:
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={taskPrompt}
              onChange={(e) => setTaskPrompt(e.target.value)}
              placeholder="e.g. Investigate credential phishing campaign and isolate lookalike domains..."
              className="flex-1 px-4 py-3 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#faae33]"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-pill-primary py-3 px-6 whitespace-nowrap text-xs font-mono font-bold"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'DISPATCH AGENT'}
            </button>
          </div>
        </form>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Previous Investigations */}
        <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-5 space-y-3">
          <div className="text-xs font-mono uppercase text-[#94a3b8] font-bold">
            Case Investigations ({investigations.length})
          </div>

          <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {investigations.map((inv) => (
              <div
                key={inv.id}
                onClick={() => setActiveInvestigation(inv)}
                className={`p-3 rounded-lg border cursor-pointer transition-all ${
                  activeInvestigation?.id === inv.id
                    ? 'bg-[#1e293b] border-[#faae33] text-white shadow-md'
                    : 'bg-[#0b0f19] border-[#1f293d] text-[#94a3b8] hover:border-[#334155]'
                }`}
              >
                <div className="font-bold text-xs truncate text-white">{inv.title}</div>
                <div className="flex items-center justify-between text-[10px] font-mono mt-2 text-[#64748b]">
                  <span className="text-[#10b981]">{inv.status}</span>
                  <span>{new Date(inv.created_at).toLocaleTimeString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Active Investigation Details */}
        <div className="lg:col-span-2 space-y-6">
          {activeInvestigation ? (
            <>
              {/* Summary & Hypothesis Card */}
              <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#1f293d] pb-3">
                  <div>
                    <h2 className="text-base font-bold text-white uppercase">{activeInvestigation.title}</h2>
                    <span className="text-[11px] font-mono text-[#faae33]">Status: {activeInvestigation.status}</span>
                  </div>
                  <span className="text-xs font-mono text-[#64748b]">
                    Case #{activeInvestigation.id.substring(0, 8)}
                  </span>
                </div>

                <div>
                  <h3 className="text-xs font-mono uppercase text-[#faae33] mb-1 font-bold">Correlated Attack Hypothesis</h3>
                  <p className="text-xs text-[#f8fafc]/90 leading-relaxed bg-[#0b0f19] p-3 rounded-lg border border-[#1f293d]">
                    {activeInvestigation.hypothesis}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-mono uppercase text-[#06b6d4] mb-1 font-bold">Investigation Executive Summary</h3>
                  <p className="text-xs text-[#94a3b8] leading-relaxed">
                    {activeInvestigation.summary}
                  </p>
                </div>
              </div>

              {/* Approval-Gated Defensive Actions */}
              <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Shield className="h-4 w-4 text-[#faae33]" /> Approval-Gated Defensive Actions
                  </h3>
                  <span className="text-xs font-mono text-[#94a3b8]">Human Authorization Enforced</span>
                </div>

                <div className="space-y-4">
                  {(activeInvestigation.actions || []).length === 0 ? (
                    <div className="text-xs text-[#64748b] py-4 text-center">No actions generated for this investigation.</div>
                  ) : (
                    activeInvestigation.actions.map((action: any) => (
                      <div
                        key={action.id}
                        className={`p-4 rounded-xl border space-y-3 ${
                          action.approval_status === 'pending'
                            ? 'bg-[#faae33]/5 border-[#faae33]/40'
                            : action.approval_status === 'executed'
                            ? 'bg-[#10b981]/5 border-[#10b981]/30'
                            : 'bg-[#ef4444]/5 border-[#ef4444]/30'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white uppercase font-mono">
                              {action.action_type}
                            </span>
                            <span className="text-xs text-[#faae33] font-mono">Target: {action.target}</span>
                          </div>
                          <span
                            className={`text-[10px] px-2 py-0.5 rounded font-mono uppercase font-bold ${
                              action.approval_status === 'pending'
                                ? 'bg-[#faae33]/20 text-[#faae33]'
                                : action.approval_status === 'executed'
                                ? 'bg-[#10b981]/20 text-[#10b981]'
                                : 'bg-[#ef4444]/20 text-[#ef4444]'
                            }`}
                          >
                            {action.approval_status}
                          </span>
                        </div>

                        <div className="text-xs text-[#94a3b8]">
                          <strong className="text-white">Rationale:</strong> {action.rationale}
                        </div>

                        <div className="text-xs text-[#94a3b8]">
                          <strong className="text-[#06b6d4]">Expected Effect:</strong> {action.expected_effect}
                        </div>

                        <div className="text-xs text-[#64748b] font-mono">
                          <strong>Rollback Plan:</strong> {action.rollback_plan}
                        </div>

                        {action.result && (
                          <div className="text-xs text-[#10b981] bg-[#10b981]/10 p-2.5 rounded font-mono">
                            {action.result}
                          </div>
                        )}

                        {action.approval_status === 'pending' && (
                          <div className="flex justify-end gap-2 pt-2 border-t border-[#1f293d]">
                            <button
                              onClick={() => handleRejectAction(action.id)}
                              disabled={actionProcessing === action.id}
                              className="px-3 py-1.5 rounded-lg bg-[#1e293b] hover:bg-[#ef4444]/20 text-xs text-[#ef4444] font-mono flex items-center gap-1 transition-colors"
                            >
                              <X className="h-3.5 w-3.5" /> Reject
                            </button>
                            <button
                              onClick={() => handleApproveAction(action.id)}
                              disabled={actionProcessing === action.id}
                              className="px-4 py-1.5 rounded-lg bg-[#faae33] hover:bg-[#ffbe53] text-xs text-[#281006] font-mono font-bold flex items-center gap-1 transition-colors"
                            >
                              {actionProcessing === action.id ? (
                                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Check className="h-3.5 w-3.5" />
                              )}
                              Authorize & Execute in Sandbox
                            </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-12 text-center text-xs text-[#64748b]">
              Select an investigation case to view analysis timeline and authorization requests.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
