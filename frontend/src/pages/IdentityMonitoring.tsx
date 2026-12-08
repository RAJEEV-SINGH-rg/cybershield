import React, { useState, useEffect } from 'react';
import {
  UserCheck, AlertTriangle, ShieldAlert, CheckCircle, RefreshCw,
  Globe, Laptop, Clock, ShieldCheck, MapPin, PlusCircle
} from 'lucide-react';
import { api } from '@/lib/api';

export function IdentityMonitoring() {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await api.security.getLoginEvents();
      setEvents(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateAnomaly = async () => {
    setSimulating(true);
    try {
      await api.security.simulateLogin({
        user_identifier: "analyst@cipherguard.ai",
        event_type: "failed",
        ip_address: "198.51.100.77",
        location: "Frankfurt, Germany",
        user_agent: "HeadlessAutomationBot/3.2"
      });
      await loadEvents();
    } catch (err: any) {
      alert(err.message || 'Simulation failed');
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1f293d] pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase text-white flex items-center gap-2">
            <UserCheck className="h-6 w-6 text-[#faae33]" /> IDENTITY & LOGIN RISK MONITORING
          </h1>
          <p className="text-xs md:text-sm text-[#94a3b8]">
            Analyzes authentication telemetry for brute-force clusters, impossible travel anomalies, and headless client signatures.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleSimulateAnomaly}
            disabled={simulating}
            className="px-4 py-2 rounded-lg bg-[#ef4444]/20 border border-[#ef4444] text-[#ef4444] hover:bg-[#ef4444]/30 text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
          >
            {simulating ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <AlertTriangle className="h-3.5 w-3.5" />}
            Simulate Impossible Travel
          </button>
        </div>
      </div>

      {/* Account Security Hygiene Checklist */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#94a3b8] mb-2 font-mono uppercase">
            <span>Privileged MFA Status</span>
            <ShieldCheck className="h-4 w-4 text-[#10b981]" />
          </div>
          <div className="text-xl font-bold text-white">Enforced (TOTP / FIDO2)</div>
          <p className="text-xs text-[#10b981] mt-1">100% of analyst & admin accounts secured.</p>
        </div>

        <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#94a3b8] mb-2 font-mono uppercase">
            <span>Authentication Policy</span>
            <Lock className="h-4 w-4 text-[#faae33]" />
          </div>
          <div className="text-xl font-bold text-white">Progressive Lockout</div>
          <p className="text-xs text-[#94a3b8] mt-1">Throttles after 3 sequential failures.</p>
        </div>

        <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-[#94a3b8] mb-2 font-mono uppercase">
            <span>Impossible Travel Guard</span>
            <Globe className="h-4 w-4 text-[#06b6d4]" />
          </div>
          <div className="text-xl font-bold text-white">Active Heuristic</div>
          <p className="text-xs text-[#06b6d4] mt-1">Geovelocity delta check enabled.</p>
        </div>
      </div>

      {/* Login Event Timeline Table */}
      <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center justify-between">
          <span>Authentication Event Stream</span>
          <button onClick={loadEvents} className="text-xs text-[#faae33] hover:underline flex items-center gap-1 font-mono">
            <RefreshCw className="h-3 w-3" /> Refresh Feed
          </button>
        </h2>

        <div className="space-y-3">
          {events.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#64748b]">No login events recorded.</div>
          ) : (
            events.map((ev) => {
              let parsedIndicators = [];
              try {
                parsedIndicators = JSON.parse(ev.risk_indicators || '[]');
              } catch {
                parsedIndicators = [];
              }

              const isHighRisk = ev.risk_score >= 50.0;
              return (
                <div
                  key={ev.id}
                  className={`p-4 rounded-xl border transition-all ${
                    isHighRisk
                      ? 'bg-[#ef4444]/5 border-[#ef4444]/30'
                      : 'bg-[#0b0f19] border-[#1f293d]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-2 py-0.5 rounded font-mono text-[10px] uppercase font-bold ${
                          ev.event_type === 'failed'
                            ? 'bg-[#ef4444]/20 text-[#ef4444]'
                            : 'bg-[#10b981]/20 text-[#10b981]'
                        }`}
                      >
                        {ev.event_type}
                      </span>
                      <span className="font-bold text-sm text-white font-mono">{ev.user_identifier}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span
                        className={`text-xs font-mono font-bold ${
                          isHighRisk ? 'text-[#ef4444]' : 'text-[#10b981]'
                        }`}
                      >
                        Risk Score: {ev.risk_score}/100
                      </span>
                      <span className="text-[11px] font-mono text-[#64748b]">
                        {new Date(ev.created_at).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3 text-xs text-[#94a3b8] font-mono">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-[#faae33]" />
                      <span>{ev.location} ({ev.country})</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Globe className="h-3.5 w-3.5 text-[#06b6d4]" />
                      <span>IP: {ev.ip_address}</span>
                    </div>
                    <div className="flex items-center gap-1.5 truncate">
                      <Laptop className="h-3.5 w-3.5 text-[#64748b]" />
                      <span className="truncate">{ev.user_agent || 'Unknown Client'}</span>
                    </div>
                  </div>

                  {parsedIndicators.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-[#1f293d] space-y-1">
                      {parsedIndicators.map((ind: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-[#ef4444]">
                          <AlertTriangle className="h-3 w-3 shrink-0" />
                          <span>{ind}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function Lock(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  );
}
