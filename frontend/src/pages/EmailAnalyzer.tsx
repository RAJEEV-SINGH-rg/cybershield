import React, { useState } from 'react';
import {
  Mail, AlertTriangle, CheckCircle, ShieldAlert, FileText,
  Upload, Download, PlusCircle, RefreshCw, ExternalLink
} from 'lucide-react';
import { api } from '@/lib/api';

const EMAIL_PRESETS = [
  {
    label: "M365 Spoofed Alert",
    sender: "Microsoft Support <sec-admin@cloud-ms-support.xyz>",
    subject: "Urgent: Your Microsoft 365 Account Will Be Terminated in 24 Hours",
    content: "Action Required: We detected strange login attempts on your tenant. Immediate verification required. Please login within 24 hours to prevent account suspension: https://paypa1-security-verify.login-portal-auth.com/account/signin\n\nAuthentication-Results: spf=fail (sender IP is 198.51.100.44)"
  },
  {
    label: "Executive Wire BEC",
    sender: "Sarah Connor (CEO) <sarah.connor@freemail-direct.com>",
    subject: "Confidential: Immediate Wire Transfer Needed for Q4 Acquisition",
    content: "Alex, I am in an offsite meeting with the board. I need an immediate wire transfer of $45,000 processed to our new escrow partner before 4 PM today. Do not call me as I am presenting, confirm via reply once initiated. Invoice attached: invoice.pdf.exe"
  },
  {
    label: "Legitimate Verification",
    sender: "GitHub Security <noreply@github.com>",
    subject: "A new public key was added to your account",
    content: "We noticed a new public key was added to your GitHub account on October 22. If this was you, no action is needed. If you did not make this change, please visit your security settings."
  }
];

export function EmailAnalyzer() {
  const [sender, setSender] = useState(EMAIL_PRESETS[0].sender);
  const [subject, setSubject] = useState(EMAIL_PRESETS[0].subject);
  const [content, setContent] = useState(EMAIL_PRESETS[0].content);
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState<any | null>(null);
  const [incidentCreated, setIncidentCreated] = useState(false);

  const handleScan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!content.trim()) return;

    setLoading(true);
    setIncidentCreated(false);
    try {
      const result = await api.scans.scanEmail({
        content: content.trim(),
        sender: sender.trim(),
        subject: subject.trim()
      });
      setScanResult(result);
    } catch (err: any) {
      alert(err.message || 'Failed to analyze email');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateIncident = async () => {
    if (!scanResult) return;
    try {
      await api.incidents.createIncident({
        title: `Phishing Alert: ${subject || 'Suspicious Email'}`,
        description: `Email phishing analysis detected high risk. Verdict: ${scanResult.verdict}. Score: ${scanResult.risk_score}/100. Sender: ${sender}`,
        severity: scanResult.risk_level === 'Critical' ? 'Critical' : 'High',
        threat_category: 'Email Phishing & BEC',
        evidence_refs: [scanResult.id]
      });
      setIncidentCreated(true);
    } catch (err: any) {
      alert(err.message || 'Failed to create incident');
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1f293d] pb-4">
        <h1 className="text-2xl font-black uppercase text-white flex items-center gap-2">
          <Mail className="h-6 w-6 text-[#3b82f6]" /> EMAIL PHISHING & BEC ANALYZER
        </h1>
        <p className="text-xs md:text-sm text-[#94a3b8]">
          Parses RFC headers, detects display name spoofing, urgency traps, credential harvesting links, and SPF/DKIM/DMARC anomalies with safe zero-execution isolation.
        </p>
      </div>

      {/* Preset Pills */}
      <div>
        <div className="text-[11px] font-mono uppercase text-[#94a3b8] mb-2">Preset Scenarios:</div>
        <div className="flex flex-wrap gap-2">
          {EMAIL_PRESETS.map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                setSender(preset.sender);
                setSubject(preset.subject);
                setContent(preset.content);
              }}
              className="px-3 py-1.5 rounded-full text-xs font-mono bg-[#111827] border border-[#1f293d] hover:border-[#3b82f6] hover:text-[#3b82f6] text-[#94a3b8] transition-colors"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6">
        <form onSubmit={handleScan} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">
                Sender Header (Display Name & Email)
              </label>
              <input
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="e.g. CEO <ceo@company.com>"
                className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#3b82f6]"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">
                Subject Line
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Security Update Required"
                className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#3b82f6]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">
              Email Body or Full Raw Headers / .EML Text
            </label>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste raw email text, headers, or messages..."
              className="w-full p-3 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#3b82f6]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-pill-primary py-2.5 px-6 text-xs font-bold font-mono"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'EXECUTE PHISHING TRIAGE'}
            </button>
          </div>
        </form>
      </div>

      {/* Results View */}
      {scanResult && (
        <div className="space-y-6">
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
                        : 'bg-[#10b981]/20 text-[#10b981]'
                    }`}
                  >
                    {scanResult.risk_level} Risk
                  </span>
                </div>
                <div className="text-xs text-[#94a3b8] mt-1">
                  Confidence: {(scanResult.confidence * 100).toFixed(0)}% | {scanResult.findings?.length || 0} Indicator(s) Correlated
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-[10px] font-mono text-[#94a3b8] uppercase">Phishing Likelihood</div>
                <div className="text-3xl font-black font-mono text-white">
                  {scanResult.risk_score}<span className="text-xs text-[#64748b]">/100</span>
                </div>
              </div>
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
                {incidentCreated ? 'Incident Created' : 'Escalate Incident'}
              </button>
            </div>
          </div>

          {/* Granular Evidence */}
          <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Detailed Phishing Findings & Evidence
            </h3>
            <div className="space-y-4">
              {scanResult.findings?.map((f: any, idx: number) => (
                <div key={idx} className="p-4 rounded-xl bg-[#0b0f19] border border-[#1f293d] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white uppercase font-mono">{f.threat_category}</span>
                    <span className="text-[10px] font-mono text-[#64748b]">+{f.risk_score_contrib} pts</span>
                  </div>
                  <div className="text-xs text-[#94a3b8]">
                    <strong className="text-[#faae33]">Evidence:</strong> {f.evidence}
                  </div>
                  <div className="text-xs text-[#94a3b8]">
                    <strong className="text-[#06b6d4]">Explanation:</strong> {f.explanation}
                  </div>
                  <div className="text-xs text-[#10b981] bg-[#10b981]/10 p-2.5 rounded-lg border border-[#10b981]/20">
                    <strong>Mitigation:</strong> {f.mitigation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
