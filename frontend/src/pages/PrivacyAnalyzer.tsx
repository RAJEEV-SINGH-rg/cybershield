import React, { useState } from 'react';
import {
  EyeOff, AlertTriangle, CheckCircle, ShieldAlert, Copy, Check,
  Download, RefreshCw, FileText, Lock
} from 'lucide-react';
import { api } from '@/lib/api';

const PRIVACY_PRESETS = [
  {
    label: "Leaked Cloud Keys & DB Config",
    text: `# Production Infrastructure Secrets
AWS_ACCESS_KEY_ID="AKIAIOSFODNN7EXAMPLE"
AWS_SECRET_ACCESS_KEY="wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY"
OPENAI_API_KEY="sk-proj-982348274982348923489234829348923489"
DATABASE_URL="postgres://postgres:SuperSecretAdminPass123!@db.internal.corp:5432/customers"
ADMIN_PASSWORD="MyUltraSecretProductionPassword2026"`
  },
  {
    label: "Customer PII & Payment Cards",
    text: `Customer Support Escalation Ticket:
Customer Name: Jane Doe
Primary Email: jane.doe@corporate-client.org
Contact Phone: +1 (555) 234-5678
Government SSN: 123-45-6789
Payment Card on File: 4532-1234-5678-9012 (Exp 12/28)
Internal IP: 192.168.1.105`
  },
  {
    label: "Sanitized Clean Sample",
    text: `System Architecture:
All microservices communicate via mTLS over private VPC subnets.
Tokens are injected dynamically via HashiCorp Vault.
No hardcoded credentials or customer personal identifiers are maintained in documentation.`
  }
];

export function PrivacyAnalyzer() {
  const [inputText, setInputText] = useState(PRIVACY_PRESETS[0].text);
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState<any | null>(null);
  const [copiedRedacted, setCopiedRedacted] = useState(false);

  const handleScan = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;

    setLoading(true);
    try {
      const res = await api.scans.scanPrivacy(inputText.trim());
      setScanResult(res);
    } catch (err: any) {
      alert(err.message || 'Privacy audit failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadRedacted = () => {
    if (!scanResult?.details?.redacted_text) return;
    const blob = new Blob([scanResult.details.redacted_text], { type: 'text/plain' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `cipherguard_redacted_doc_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(href);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1f293d] pb-4">
        <h1 className="text-2xl font-black uppercase text-white flex items-center gap-2">
          <EyeOff className="h-6 w-6 text-[#f59e0b]" /> PRIVACY RISK & SECRET EXPOSURE ANALYZER
        </h1>
        <p className="text-xs md:text-sm text-[#94a3b8]">
          Scans documents, logs, and code snippets for leaked API keys, tokens, passwords, and sensitive PII. Generates instant masked redactions to maintain GDPR and PCI-DSS compliance.
        </p>
      </div>

      {/* Preset Scenarios */}
      <div>
        <div className="text-[11px] font-mono uppercase text-[#94a3b8] mb-2">Preset Data Samples:</div>
        <div className="flex flex-wrap gap-2">
          {PRIVACY_PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => {
                setInputText(p.text);
              }}
              className="px-3 py-1.5 rounded-full text-xs font-mono bg-[#111827] border border-[#1f293d] hover:border-[#f59e0b] hover:text-[#f59e0b] text-[#94a3b8] transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editor & Scan Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Box */}
        <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase text-white font-bold">Unsanitized Input Text</span>
              <span className="text-[11px] font-mono text-[#64748b]">{inputText.length} chars</span>
            </div>
            <textarea
              rows={12}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste logs, configuration files, or sensitive document text..."
              className="w-full p-3 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#f59e0b] resize-none"
            />
          </div>

          <div className="flex justify-end pt-3 border-t border-[#1f293d]">
            <button
              onClick={() => handleScan()}
              disabled={loading}
              className="btn-pill-primary py-2.5 px-6 text-xs font-mono font-bold"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'EXECUTE PRIVACY SCAN'}
            </button>
          </div>
        </div>

        {/* Redacted Preview Box */}
        <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-mono uppercase text-[#10b981] font-bold">
                Redaction Preview (Masked)
              </span>
              {scanResult?.details?.redacted_text && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(scanResult.details.redacted_text);
                      setCopiedRedacted(true);
                      setTimeout(() => setCopiedRedacted(false), 2000);
                    }}
                    className="text-xs text-[#faae33] hover:underline flex items-center gap-1 font-mono"
                  >
                    {copiedRedacted ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    Copy Redacted
                  </button>
                  <button
                    onClick={handleDownloadRedacted}
                    className="text-xs text-[#06b6d4] hover:underline flex items-center gap-1 font-mono"
                  >
                    <Download className="h-3.5 w-3.5" /> Export TXT
                  </button>
                </div>
              )}
            </div>

            <textarea
              readOnly
              rows={12}
              value={scanResult?.details?.redacted_text || 'Run scan to generate masked redaction preview...'}
              className="w-full p-3 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-[#10b981] font-mono text-xs outline-none resize-none"
            />
          </div>

          <div className="pt-3 border-t border-[#1f293d] text-xs font-mono text-[#64748b]">
            Masked with bullet characters to prevent credential leakage.
          </div>
        </div>
      </div>

      {/* Findings Breakdown */}
      {scanResult && (
        <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#1f293d] pb-3">
            <div className="flex items-center gap-3">
              <span
                className={`text-xs px-2.5 py-0.5 rounded-full font-mono font-bold uppercase ${
                  scanResult.risk_level === 'Critical'
                    ? 'bg-[#ef4444]/20 text-[#ef4444]'
                    : scanResult.risk_level === 'High'
                    ? 'bg-[#f97316]/20 text-[#f97316]'
                    : 'bg-[#10b981]/20 text-[#10b981]'
                }`}
              >
                {scanResult.risk_level} Exposure
              </span>
              <span className="text-base font-bold text-white uppercase">{scanResult.verdict}</span>
            </div>
            <span className="text-2xl font-black font-mono text-white">
              {scanResult.risk_score} / 100
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scanResult.findings?.map((f: any, idx: number) => (
              <div key={idx} className="p-4 rounded-xl bg-[#0b0f19] border border-[#1f293d] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white font-mono">{f.threat_category}</span>
                  <span className="text-[10px] font-mono text-[#ef4444]">+{f.risk_score_contrib} pts</span>
                </div>
                <div className="text-xs text-[#faae33] font-mono break-all">{f.evidence}</div>
                <div className="text-xs text-[#94a3b8]">{f.explanation}</div>
                <div className="text-xs text-[#10b981] bg-[#10b981]/10 p-2.5 rounded font-mono">
                  <strong>Remediation:</strong> {f.mitigation}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
