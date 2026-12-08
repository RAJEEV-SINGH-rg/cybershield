import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield, AlertTriangle, CheckCircle, Activity, Globe, Mail, FileSearch,
  EyeOff, Cpu, ArrowUpRight, ChevronRight, RefreshCw, Bot, Bell
} from 'lucide-react';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip,
  PieChart, Pie, Cell
} from 'recharts';
import { api } from '@/lib/api';
import { AnimatedNumber, TextRoll, Link001, ProgressiveBlur } from '@/components/ui/skiper-ui';

export function Dashboard() {
  const [summary, setSummary] = useState<any | null>(null);
  const [trends, setTrends] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [sumData, trData] = await Promise.all([
        api.dashboard.getSummary(),
        api.dashboard.getTrends()
      ]);
      setSummary(sumData);
      setTrends(trData);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <RefreshCw className="h-8 w-8 text-[var(--primary)] animate-spin" />
        <span className="text-sm font-mono text-[var(--muted-foreground)]">Ingesting database telemetry...</span>
      </div>
    );
  }

  const postureScore = summary?.posture_score || 85;
  const severityColors = ['#ef4444', '#f97316', '#eab308', 'oklch(0.8520 0.0205 100.6306)'];

  return (
    <div className="space-y-6">
      {/* Top Banner & Title */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-[var(--border)]">
        <div>
          <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-[var(--foreground)] flex items-center gap-2">
            <TextRoll>SOC DEFENSE OVERVIEW</TextRoll>
          </h1>
          <p className="text-xs md:text-sm text-[var(--muted-foreground)]">
            Real-time security telemetry, explainable risk posture, and post-quantum migration tracking.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadDashboardData}
            className="px-3 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
          <Link
            to="/agent"
            className="btn-pill-primary text-xs py-2 px-4 shadow-md cursor-pointer"
          >
            Launch AI Agent <Bot className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Pending Agent Action Alert Banner */}
      {summary?.pending_agent_actions > 0 && (
        <div className="p-4 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-[var(--primary)]/20 flex items-center justify-center text-[var(--primary)] shrink-0">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-[var(--primary)]">
                {summary.pending_agent_actions} Approval-Gated Action(s) Require Human Authorization
              </div>
              <div className="text-xs text-[var(--muted-foreground)]">
                AI Agent synthesized sandbox containment actions targeting correlated indicators.
              </div>
            </div>
          </div>
          <Link
            to="/agent"
            className="text-xs px-4 py-2 rounded-full font-bold bg-[var(--primary)] text-[var(--primary-foreground)] hover:brightness-110 transition-colors whitespace-nowrap text-center cursor-pointer"
          >
            Review & Authorize
          </Link>
        </div>
      )}

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Posture Card */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 relative overflow-hidden stat-card-hover">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)] mb-2 font-mono uppercase">
            <span>Overall Posture Score</span>
            <Shield className="h-4 w-4 text-[var(--primary)]" />
          </div>
          <div className="flex items-baseline gap-2">
            <AnimatedNumber value={postureScore} className="text-3xl font-extrabold text-[var(--foreground)]" />
            <span className="text-xs text-[var(--muted-foreground)] font-mono">/ 100</span>
          </div>
          <div className="mt-2 text-xs font-semibold text-[var(--primary)] flex items-center gap-1">
            <CheckCircle className="h-3.5 w-3.5" /> {summary?.posture_status || 'Robust Defense'}
          </div>
          <div className="mt-3 w-full bg-[var(--muted)]/40 rounded-full h-1.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[var(--primary)]/60 to-[var(--primary)] h-full rounded-full transition-all duration-500"
              style={{ width: `${postureScore}%` }}
            />
          </div>
        </div>

        {/* Total Scans */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 stat-card-hover">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)] mb-2 font-mono uppercase">
            <span>Telemetry Scans</span>
            <Activity className="h-4 w-4 text-[var(--primary)]" />
          </div>
          <div className="text-3xl font-extrabold text-[var(--foreground)] font-mono">
            <AnimatedNumber value={summary?.total_scans || 0} />
          </div>
          <div className="mt-2 text-xs text-[var(--muted-foreground)]">
            Across URL, Email, Binary & PQC
          </div>
        </div>

        {/* Threats Detected */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 stat-card-hover">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)] mb-2 font-mono uppercase">
            <span>Threats Identified</span>
            <AlertTriangle className="h-4 w-4 text-[var(--destructive)]" />
          </div>
          <div className="text-3xl font-extrabold text-[var(--destructive)] font-mono">
            <AnimatedNumber value={summary?.threats_detected || 0} />
          </div>
          <div className="mt-2 text-xs text-[var(--destructive)]/80 font-medium">
            <AnimatedNumber value={summary?.critical_findings || 0} /> Critical / <AnimatedNumber value={summary?.high_findings || 0} /> High
          </div>
        </div>

        {/* Open Incidents */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 stat-card-hover">
          <div className="flex items-center justify-between text-xs text-[var(--muted-foreground)] mb-2 font-mono uppercase">
            <span>Active Incidents</span>
            <AlertTriangle className="h-4 w-4 text-[#f97316]" />
          </div>
          <div className="text-3xl font-extrabold text-[#f97316] font-mono">
            <AnimatedNumber value={summary?.open_incidents || 0} />
          </div>
          <div className="mt-2 text-xs text-[var(--muted-foreground)]">
            <AnimatedNumber value={summary?.active_indicators || 0} /> IOCs indexed in watchlist
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Trend Chart */}
        <div className="lg:col-span-2 bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 card-hover">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[var(--foreground)] uppercase tracking-wider">
                Threat Activity & Ingestion Trend
              </h2>
              <p className="text-xs text-[var(--muted-foreground)]">7-day volume of submitted telemetry and blocked anomalies</p>
            </div>
            <span className="text-xs font-mono text-[var(--primary)] bg-[var(--primary)]/10 px-2 py-0.5 rounded">
              Live Feed
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends?.trends || []}>
                <defs>
                  <linearGradient id="colorThreats" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorScans" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.8520 0.0205 100.6306)" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="oklch(0.8520 0.0205 100.6306)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" stroke="oklch(0.6348 0.0113 81.7875)" fontSize={11} tickLine={false} />
                <YAxis stroke="oklch(0.6348 0.0113 81.7875)" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'oklch(0.2264 0 0)',
                    borderColor: 'oklch(0.2931 0 0)',
                    borderRadius: '8px',
                    color: 'oklch(0.9173 0.0133 82.4015)',
                    fontSize: '12px'
                  }}
                />
                <Area type="monotone" dataKey="scans" stroke="oklch(0.8520 0.0205 100.6306)" strokeWidth={2} fillOpacity={1} fill="url(#colorScans)" name="Scans" />
                <Area type="monotone" dataKey="threats" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorThreats)" name="Threats" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Severity Distribution Donut */}
        <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 flex flex-col justify-between card-hover">
          <div>
            <h2 className="text-sm font-bold text-[var(--foreground)] uppercase tracking-wider mb-1">
              Threat Severity Split
            </h2>
            <p className="text-xs text-[var(--muted-foreground)]">Aggregated by risk impact level</p>
          </div>

          <div className="h-48 w-full my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summary?.severity_distribution || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="count"
                >
                  {(summary?.severity_distribution || []).map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color || severityColors[index % severityColors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'oklch(0.2264 0 0)',
                    borderColor: 'oklch(0.2931 0 0)',
                    borderRadius: '8px',
                    color: 'oklch(0.9173 0.0133 82.4015)',
                    fontSize: '12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-mono pt-3 border-t border-[var(--border)]">
            {(summary?.severity_distribution || []).map((s: any) => (
              <div key={s.name} className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="text-[var(--muted-foreground)]">{s.name}:</span>
                <span className="font-bold text-[var(--foreground)]">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Launch Analysis Tools */}
      <div>
        <h2 className="text-sm font-bold text-[var(--foreground)] uppercase tracking-wider mb-3">
          Specialized Analysis Workspaces
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <Link
            to="/url-scanner"
            className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition-all flex flex-col items-center text-center group cursor-pointer card-hover"
          >
            <Globe className="h-6 w-6 text-[var(--primary)] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-[var(--foreground)]">URL Scanner</span>
            <span className="text-[10px] text-[var(--muted-foreground)] mt-1 font-mono">SSRF & Homoglyphs</span>
          </Link>

          <Link
            to="/email-analyzer"
            className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition-all flex flex-col items-center text-center group cursor-pointer card-hover"
          >
            <Mail className="h-6 w-6 text-[var(--primary)] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-[var(--foreground)]">Email Phishing</span>
            <span className="text-[10px] text-[var(--muted-foreground)] mt-1 font-mono">BEC & SPF Headers</span>
          </Link>

          <Link
            to="/file-analysis"
            className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition-all flex flex-col items-center text-center group cursor-pointer card-hover"
          >
            <FileSearch className="h-6 w-6 text-[var(--primary)] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-[var(--foreground)]">File Inspection</span>
            <span className="text-[10px] text-[var(--muted-foreground)] mt-1 font-mono">Magic Bytes & Hashes</span>
          </Link>

          <Link
            to="/privacy-analyzer"
            className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition-all flex flex-col items-center text-center group cursor-pointer card-hover"
          >
            <EyeOff className="h-6 w-6 text-[var(--primary)] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-[var(--foreground)]">Privacy Guard</span>
            <span className="text-[10px] text-[var(--muted-foreground)] mt-1 font-mono">Secret & PII Redaction</span>
          </Link>

          <Link
            to="/quantum-readiness"
            className="p-4 rounded-xl bg-[var(--card)] border border-[var(--border)] hover:border-[var(--primary)] transition-all flex flex-col items-center text-center group cursor-pointer card-hover"
          >
            <Cpu className="h-6 w-6 text-[var(--primary)] mb-2 group-hover:scale-110 transition-transform" />
            <span className="text-xs font-bold text-[var(--foreground)]">Quantum Ready</span>
            <span className="text-[10px] text-[var(--muted-foreground)] mt-1 font-mono">FIPS 203/204/205</span>
          </Link>
        </div>
      </div>

      {/* Recent Scans Table */}
      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 relative overflow-hidden card-hover">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-[var(--foreground)] uppercase tracking-wider">
            Recent Analysis Telemetry
          </h2>
          <Link001 to="/reports" className="text-xs text-[var(--primary)] font-mono">
            View All Reports
          </Link001>
        </div>

        <div className="overflow-x-auto relative">
          <table className="w-full text-left text-xs">
            <thead className="bg-[var(--muted)]/20 text-[var(--muted-foreground)] font-mono uppercase text-[10px] border-b border-[var(--border)]">
              <tr>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Target</th>
                <th className="py-2.5 px-3">Risk Score</th>
                <th className="py-2.5 px-3">Verdict</th>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {(summary?.recent_scans || []).map((scan: any) => (
                <tr key={scan.id} className="hover:bg-[var(--muted)]/10 transition-colors">
                  <td className="py-3 px-3 font-mono uppercase text-[11px] font-bold text-[var(--primary)]">
                    {scan.scan_type}
                  </td>
                  <td className="py-3 px-3 max-w-xs truncate text-[var(--foreground)] font-mono">
                    {scan.target}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full font-mono text-[10px] font-bold ${
                        scan.risk_score >= 70
                          ? 'bg-[var(--destructive)]/20 text-[var(--destructive)]'
                          : scan.risk_score >= 35
                          ? 'bg-[#f59e0b]/20 text-[#f59e0b]'
                          : 'bg-[#10b981]/20 text-[#10b981]'
                      }`}
                    >
                      {scan.risk_score} / 100
                    </span>
                  </td>
                  <td className="py-3 px-3 text-[var(--muted-foreground)]">
                    {scan.verdict}
                  </td>
                  <td className="py-3 px-3 text-[var(--muted-foreground)]/70 font-mono text-[10px]">
                    {new Date(scan.created_at).toLocaleString()}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <Link001
                      to={
                        scan.scan_type === 'url'
                          ? '/url-scanner'
                          : scan.scan_type === 'email'
                          ? '/email-analyzer'
                          : scan.scan_type === 'file'
                          ? '/file-analysis'
                          : scan.scan_type === 'privacy'
                          ? '/privacy-analyzer'
                          : '/quantum-readiness'
                      }
                      className="text-[var(--primary)] text-xs"
                    >
                      Inspect
                    </Link001>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
