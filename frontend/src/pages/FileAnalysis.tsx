import React, { useState } from 'react';
import {
  FileSearch, AlertTriangle, CheckCircle, ShieldAlert, Upload,
  Download, PlusCircle, RefreshCw, Copy, Check, File
} from 'lucide-react';
import { api } from '@/lib/api';

const FILE_PRESETS = [
  {
    name: "Quarterly_Bonus_Statement.pdf.exe",
    content: "MZ\x90\x00\x03\x00\x00\x00\x04\x00\x00\x00This is a simulated PE binary masquerading with dual extension.",
    desc: "Disguised executable with double-extension and MZ header"
  },
  {
    name: "Employee_Handbook_2026.pdf",
    content: "%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\nStandard safe PDF content with verified magic bytes.",
    desc: "Authentic PDF document with correct magic bytes"
  }
];

export function FileAnalysis() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [scanResult, setScanResult] = useState<any | null>(null);
  const [copiedHash, setCopiedHash] = useState(false);
  const [incidentCreated, setIncidentCreated] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleAnalyzeFile = async (fileToScan?: File) => {
    const file = fileToScan || selectedFile;
    if (!file) {
      alert("Please select a file to analyze.");
      return;
    }

    setLoading(true);
    setIncidentCreated(false);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.scans.scanFile(formData);
      setScanResult(res);
    } catch (err: any) {
      alert(err.message || 'File analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadPreset = (preset: typeof FILE_PRESETS[0]) => {
    const blob = new Blob([preset.content], { type: 'text/plain' });
    const file = new (window as any).File([blob], preset.name);
    setSelectedFile(file);
    handleAnalyzeFile(file);
  };

  const handleCreateIncident = async () => {
    if (!scanResult) return;
    try {
      await api.incidents.createIncident({
        title: `Malicious Binary: ${scanResult.target}`,
        description: `File inspection detected critical static anomaly. Verdict: ${scanResult.verdict}. Score: ${scanResult.risk_score}/100. SHA-256: ${scanResult.details?.sha256}`,
        severity: scanResult.risk_level === 'Critical' ? 'Critical' : 'High',
        threat_category: 'Malware & Trojan Dropper',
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
          <FileSearch className="h-6 w-6 text-[#10b981]" /> STATIC BINARY & FILE RISK ANALYZER
        </h1>
        <p className="text-xs md:text-sm text-[#94a3b8]">
          Defensive triage without execution. Validates magic byte signatures, unmasks double extensions, and computes cryptographic SHA-256 hashes safely in-memory.
        </p>
      </div>

      {/* Preset Buttons */}
      <div>
        <div className="text-[11px] font-mono uppercase text-[#94a3b8] mb-2">Simulated Test Fixtures:</div>
        <div className="flex flex-wrap gap-2">
          {FILE_PRESETS.map((p) => (
            <button
              key={p.name}
              onClick={() => handleLoadPreset(p)}
              className="px-3 py-1.5 rounded-full text-xs font-mono bg-[#111827] border border-[#1f293d] hover:border-[#10b981] hover:text-[#10b981] text-[#94a3b8] transition-colors"
            >
              {p.name} ({p.desc.substring(0, 30)}...)
            </button>
          ))}
        </div>
      </div>

      {/* File Upload Box */}
      <div className="bg-[#111827] border-2 border-dashed border-[#1f293d] hover:border-[#10b981] rounded-2xl p-8 text-center transition-all">
        <div className="max-w-md mx-auto space-y-4">
          <div className="h-14 w-14 rounded-full bg-[#10b981]/10 text-[#10b981] flex items-center justify-center mx-auto">
            <Upload className="h-7 w-7" />
          </div>
          <div>
            <div className="text-base font-bold text-white">Upload Artifact for Static Dissection</div>
            <p className="text-xs text-[#94a3b8] mt-1">
              Supports PDF, DOCX, ZIP, CSV, TXT, and binary executables up to 10MB. Content is inspected without dynamic execution.
            </p>
          </div>

          <div className="flex items-center justify-center gap-3">
            <input
              type="file"
              id="file-input"
              onChange={handleFileUpload}
              className="hidden"
            />
            <label
              htmlFor="file-input"
              className="btn-pill-ghost text-xs px-5 py-2.5 cursor-pointer"
            >
              Choose Local File
            </label>
            {selectedFile && (
              <button
                onClick={() => handleAnalyzeFile()}
                disabled={loading}
                className="btn-pill-primary text-xs px-6 py-2.5"
              >
                {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Inspect Artifact'}
              </button>
            )}
          </div>

          {selectedFile && (
            <div className="text-xs font-mono text-[#faae33] bg-[#0b0f19] py-2 px-3 rounded-lg border border-[#1f293d] inline-block">
              Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
            </div>
          )}
        </div>
      </div>

      {/* Results */}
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
                        : 'bg-[#10b981]/20 text-[#10b981]'
                    }`}
                  >
                    {scanResult.risk_level} Risk
                  </span>
                </div>
                <div className="text-xs text-[#94a3b8] mt-1 font-mono">
                  Target: <span className="text-white">{scanResult.target}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <div className="text-[10px] font-mono text-[#94a3b8] uppercase">Risk Score</div>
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
                {incidentCreated ? 'Incident Created' : 'Escalate Threat'}
              </button>
            </div>
          </div>

          {/* Metadata Card */}
          <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-5">
            <h3 className="text-xs font-mono uppercase text-[#94a3b8] mb-3">Cryptographic & Header Fingerprint</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs font-mono">
              <div className="p-3 bg-[#0b0f19] rounded-lg border border-[#1f293d]">
                <div className="text-[#64748b]">SHA-256 HASH</div>
                <div className="text-white truncate mt-1 flex items-center justify-between">
                  <span>{scanResult.details?.sha256?.substring(0, 16)}...</span>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(scanResult.details?.sha256 || '');
                      setCopiedHash(true);
                      setTimeout(() => setCopiedHash(false), 2000);
                    }}
                    className="text-[#faae33] hover:text-white"
                  >
                    {copiedHash ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  </button>
                </div>
              </div>

              <div className="p-3 bg-[#0b0f19] rounded-lg border border-[#1f293d]">
                <div className="text-[#64748b]">DETECTED FORMAT</div>
                <div className="text-[#faae33] font-bold mt-1 truncate">
                  {scanResult.details?.detected_desc || 'Unknown'}
                </div>
              </div>

              <div className="p-3 bg-[#0b0f19] rounded-lg border border-[#1f293d]">
                <div className="text-[#64748b]">MIME-TYPE</div>
                <div className="text-white mt-1 truncate">
                  {scanResult.details?.detected_mime || 'application/octet-stream'}
                </div>
              </div>

              <div className="p-3 bg-[#0b0f19] rounded-lg border border-[#1f293d]">
                <div className="text-[#64748b]">BYTE SIZE</div>
                <div className="text-white mt-1">
                  {scanResult.details?.file_size_human || '0 KB'}
                </div>
              </div>
            </div>
          </div>

          {/* Findings */}
          <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Inspection Findings
            </h3>
            <div className="space-y-4">
              {scanResult.findings?.map((f: any, idx: number) => (
                <div key={idx} className="p-4 rounded-xl bg-[#0b0f19] border border-[#1f293d] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white font-mono uppercase">{f.threat_category}</span>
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
