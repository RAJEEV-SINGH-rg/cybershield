import React, { useState, useEffect } from 'react';
import {
  Globe, AlertTriangle, CheckCircle, ShieldAlert, ArrowRight,
  Download, PlusCircle, RefreshCw, Copy, Check
} from 'lucide-react';
import { api } from '@/lib/api';

const PRESET_EXAMPLES = [
  {
    label: "Homoglyph Phishing",
    url: "https://paypa1-security-verify.login-portal-auth.com/account/signin",
    desc: "Character substitution (paypa1) + credential keyword lure"
  },
  {
    label: "SSRF Cloud Metadata",
    url: "http://169.254.169.254/latest/meta-data/iam/security-credentials",
    desc: "Internal AWS/GCP instance metadata endpoint"
  },
  {
    label: "Raw IP Host",
    url: "http://198.51.100.88:8080/portal/verify-credentials",
    desc: "Unencrypted HTTP bare IP address on non-standard port"
  },
  {
    label: "Likely Legitimate",
    url: "https://github.com/security/advisories",
    desc: "Clean registered apex domain with HTTPS"
  }
];

export function UrlScanner() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState<any | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [incidentCreated, setIncidentCreated] = useState(false);

  useEffect(() => {
    loadScanHistory();
  }, []);

  const loadScanHistory = async () => {
    try {
      const scans = await api.scans.listScans({ scan_type: 'url' });
      setHistory(scans || []);
      if (scans && scans.length > 0 && !scanResult) {
        setScanResult(scans[0]);
        setUrl(scans[0].target);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleScan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!url.trim()) return;

    setLoading(true);
    setIncidentCreated(false);
    try {
      const result = await api.scans.scanUrl(url.trim());
      setScanResult(result);
      loadScanHistory();
    } catch (err: any) {
      alert(err.message || 'Failed to scan URL');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateIncident = async () => {
    if (!scanResult) return;
    try {
      await api.incidents.createIncident({
        title: `Suspicious URL: ${scanResult.target.substring(0, 50)}`,
        description: `Automated incident created from URL scan. Verdict: ${scanResult.verdict}. Score: ${scanResult.risk_score}/100. Evidence: ${scanResult.findings_summary}`,
        severity: scanResult.risk_level === 'Critical' ? 'Critical' : 'High',
        threat_category: 'URL Phishing & SSRF',
        evidence_refs: [scanResult.id]
      });
      setIncidentCreated(true);
    } catch (err: any) {
      alert(err.message || 'Failed to create incident');
    }
  };

  const handleDownloadReport = () => {
    if (!scanResult) return;
    const blob = new Blob([JSON.stringify(scanResult, null, 2)], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `cipherguard_url_scan_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(href);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="border-b border-[#1f293d] pb-4">
        <h1 className="text-2xl font-black uppercase text-white flex items-center gap-2">
          <Globe className="h-6 w-6 text-[#faae33]" /> INTELLIGENT URL & SSRF SCANNER
        </h1>
        <p className="text-xs md:text-sm text-[#94a3b8]">
          Defensive passive URL analysis. Blocks SSRF against private CIDRs, detects IDN homoglyphs, and scores credential lures without arbitrary code execution.
        </p>
      </div>

      {/* Preset Example Pills */}
      <div>
        <div className="text-[11px] font-mono uppercase text-[#94a3b8] mb-2">Preset Test Scenarios:</div>
        <div className="flex flex-wrap gap-2">
          {PRESET_EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              onClick={() => {
                setUrl(ex.url);
              }}
              className="px-3 py-1.5 rounded-full text-xs font-mono bg-[#111827] border border-[#1f293d] hover:border-[#faae33] hover:text-[#faae33] text-[#94a3b8] transition-colors flex items-center gap-1.5"
            >
              <span>{ex.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Input Box */}
      <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-5">
        <form onSubmit={handleScan} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enter destination URL (e.g. https://...)"
              className="w-full px-4 py-3 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs md:text-sm outline-none focus:border-[#faae33]"
            />
            {url && (
              <button
                type="button"
                onClick={() => setUrl('')}
                className="absolute right-3 top-3 text-[#64748b] hover:text-white text-xs font-mono"
              >
                CLEAR
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-pill-primary py-3 px-6 whitespace-nowrap"
          >
            {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'ANALYZE URL'}
          </button>
        </form>
      </div>

      {/* Scan Results View */}
      {scanResult && (
        <div className="space-y-6">
          {/* Verdict Banner */}
          <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div
                className={`h-16 w-16 rounded-2xl flex items-center justify-center shrink-0 ${
                  scanResult.risk_score >= 70
                    ? 'bg-[#ef4444]/20 border border-[#ef4444] text-[#ef4444]'
                    : scanResult.risk_score >= 35
                    ? 'bg-[#f59e0b]/20 border border-[#f59e0b] text-[#f59e0b]'
                    : 'bg-[#10b981]/20 border border-[#10b981] text-[#10b981]'
                }`}
              >
                {scanResult.risk_score >= 70 ? (
                  <ShieldAlert className="h-8 w-8" />
                ) : scanResult.risk_score >= 35 ? (
                  <AlertTriangle className="h-8 w-8" />
                ) : (
                  <CheckCircle className="h-8 w-8" />
                )}
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-black uppercase text-white tracking-tight">
                    {scanResult.verdict}
                  </h2>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-mono font-bold uppercase ${
                      scanResult.risk_level === 'Critical'
                        ? 'bg-[#ef4444]/20 text-[#ef4444]'
                        : scanResult.risk_level === 'High'
                        ? 'bg-[#f97316]/20 text-[#f97316]'
                        : scanResult.risk_level === 'Medium'
                        ? 'bg-[#eab308]/20 text-[#eab308]'
                        : 'bg-[#10b981]/20 text-[#10b981]'
                    }`}
                  >
                    {scanResult.risk_level} Risk
                  </span>
                </div>
                <div className="text-xs text-[#94a3b8] mt-1 font-mono break-all">
                  Target: <span className="text-white">{scanResult.target}</span>
                </div>
              </div>
            </div>

            {/* Score & Actions */}
            <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 pt-4 md:pt-0 border-[#1f293d]">
              <div className="text-right">
                <div className="text-[10px] font-mono text-[#94a3b8] uppercase">Risk Metric</div>
                <div className="text-3xl font-black font-mono text-white">
                  {scanResult.risk_score}<span className="text-xs text-[#64748b]">/100</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleDownloadReport}
                  className="px-3 py-2 rounded-lg bg-[#1e293b] hover:bg-[#334155] text-xs text-white font-mono flex items-center gap-1.5 transition-colors"
                  title="Export JSON report"
                >
                  <Download className="h-3.5 w-3.5" /> JSON
                </button>
                <button
                  onClick={handleCreateIncident}
                  disabled={incidentCreated}
                  className={`px-3 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors ${
                    incidentCreated
                      ? 'bg-[#10b981] text-white'
                      : 'bg-[#faae33] text-[#281006] hover:bg-[#ffbe53]'
                  }`}
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  {incidentCreated ? 'Incident Created' : 'Create Incident'}
                </button>
              </div>
            </div>
          </div>

          {/* Granular Findings List */}
          <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center justify-between">
              <span>Granular Evidence & Detections</span>
              <span className="text-xs font-mono text-[#94a3b8]">
                {scanResult.findings?.length || 0} Indicator(s) Correlated
              </span>
            </h3>

            <div className="space-y-4">
              {scanResult.findings?.map((f: any, idx: number) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-[#0b0f19] border border-[#1f293d] space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded font-mono uppercase font-bold ${
                          f.severity === 'Critical'
                            ? 'bg-[#ef4444]/20 text-[#ef4444]'
                            : f.severity === 'High'
                            ? 'bg-[#f97316]/20 text-[#f97316]'
                            : 'bg-[#eab308]/20 text-[#eab308]'
                        }`}
                      >
                        {f.severity}
                      </span>
                      <span className="font-bold text-sm text-white">{f.threat_category}</span>
                    </div>
                    <span className="text-[10px] font-mono text-[#64748b]">
                      Method: {f.detection_method} | +{f.risk_score_contrib} pts
                    </span>
                  </div>

                  <div className="text-xs text-[#94a3b8]">
                    <span className="text-[#faae33] font-semibold">Evidence: </span>
                    <span className="font-mono text-white">{f.evidence}</span>
                  </div>

                  <div className="text-xs text-[#94a3b8] leading-relaxed">
                    <span className="text-[#06b6d4] font-semibold">Explanation: </span>
                    {f.explanation}
                  </div>

                  <div className="text-xs text-[#10b981] bg-[#10b981]/10 p-2.5 rounded-lg border border-[#10b981]/20">
                    <span className="font-bold">Remediation: </span>
                    {f.mitigation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* History */}
      <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-5">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
          Historical URL Analyses
        </h3>
        <div className="divide-y divide-[#1f293d]">
          {history.length === 0 ? (
            <div className="py-4 text-center text-xs text-[#64748b]">No URL analyses yet.</div>
          ) : (
            history.slice(0, 5).map((h) => (
              <div
                key={h.id}
                onClick={() => setScanResult(h)}
                className="py-3 flex items-center justify-between text-xs hover:bg-[#1e293b]/50 px-2 rounded cursor-pointer transition-colors"
              >
                <div className="truncate max-w-md font-mono text-white">{h.target}</div>
                <div className="flex items-center gap-3">
                  <span
                    className={`font-mono text-[10px] px-2 py-0.5 rounded font-bold ${
                      h.risk_score >= 70
                        ? 'bg-[#ef4444]/20 text-[#ef4444]'
                        : 'bg-[#10b981]/20 text-[#10b981]'
                    }`}
                  >
                    {h.risk_score}/100
                  </span>
                  <span className="text-[#64748b] text-[10px] font-mono">
                    {new Date(h.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
