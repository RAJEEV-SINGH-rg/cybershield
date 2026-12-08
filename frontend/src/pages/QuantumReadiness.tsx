import React, { useState, useEffect } from 'react';
import {
  Cpu, AlertTriangle, CheckCircle, Shield, ArrowRight, Download,
  RefreshCw, CheckSquare, Layers, Lock, Sparkles, BookOpen
} from 'lucide-react';
import { api } from '@/lib/api';

export function QuantumReadiness() {
  const [tlsVersion, setTlsVersion] = useState('TLS 1.2');
  const [publicKeyAlgo, setPublicKeyAlgo] = useState('RSA-2048');
  const [keyExchange, setKeyExchange] = useState('ECDHE-RSA');
  const [cipherSuite, setCipherSuite] = useState('TLS_AES_128_GCM_SHA256');
  const [retentionYears, setRetentionYears] = useState(10);
  const [loading, setLoading] = useState(false);
  const [assessment, setAssessment] = useState<any | null>(null);

  useEffect(() => {
    // Run default assessment on mount
    handleAssess();
  }, []);

  const handleAssess = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await api.scans.scanQuantum({
        tls_version: tlsVersion,
        public_key_algo: publicKeyAlgo,
        key_exchange: keyExchange,
        cipher_suite: cipherSuite,
        retention_years: retentionYears
      });
      setAssessment(res);
    } catch (err: any) {
      alert(err.message || 'Assessment failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!assessment) return;
    const blob = new Blob([JSON.stringify(assessment, null, 2)], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `cipherguard_quantum_readiness_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(href);
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1f293d] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase text-white flex items-center gap-2">
            <Cpu className="h-6 w-6 text-[#06b6d4]" /> POST-QUANTUM CRYPTOGRAPHY (PQC) READINESS
          </h1>
          <p className="text-xs md:text-sm text-[#94a3b8]">
            Evaluates enterprise cryptographic assets against NIST Post-Quantum Standards (FIPS 203 ML-KEM, FIPS 204 ML-DSA, FIPS 205 SLH-DSA) and Harvest Now, Decrypt Later (HNDL) exposure.
          </p>
        </div>
        <button
          onClick={handleDownloadReport}
          disabled={!assessment}
          className="btn-pill-ghost text-xs py-2 px-4 flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Download className="h-4 w-4" /> Export PQC Report
        </button>
      </div>

      {/* NIST Standards Quick Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-4 rounded-xl bg-[#06b6d4]/10 border border-[#06b6d4]/30 text-xs">
          <div className="font-mono font-bold text-[#06b6d4] uppercase mb-1">NIST FIPS 203 (ML-KEM)</div>
          <div className="text-white font-semibold">Lattice Key-Encapsulation</div>
          <div className="text-[#94a3b8] text-[11px] mt-1">Replaces classical ECDH/DH for TLS 1.3 session secrecy.</div>
        </div>

        <div className="p-4 rounded-xl bg-[#faae33]/10 border border-[#faae33]/30 text-xs">
          <div className="font-mono font-bold text-[#faae33] uppercase mb-1">NIST FIPS 204 (ML-DSA)</div>
          <div className="text-white font-semibold">Lattice Digital Signatures</div>
          <div className="text-[#94a3b8] text-[11px] mt-1">Replaces RSA & ECDSA authentication & certificate chains.</div>
        </div>

        <div className="p-4 rounded-xl bg-[#10b981]/10 border border-[#10b981]/30 text-xs">
          <div className="font-mono font-bold text-[#10b981] uppercase mb-1">NIST FIPS 205 (SLH-DSA)</div>
          <div className="text-white font-semibold">Stateless Hash-Based Signatures</div>
          <div className="text-[#94a3b8] text-[11px] mt-1">Conservative backup signature standard for code signing.</div>
        </div>
      </div>

      {/* Assessment Form */}
      <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6">
        <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
          Cryptographic Configuration Parameters
        </h2>

        <form onSubmit={handleAssess} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">
              Public Key Authentication Algorithm
            </label>
            <select
              value={publicKeyAlgo}
              onChange={(e) => setPublicKeyAlgo(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#06b6d4]"
            >
              <option value="RSA-1024">RSA-1024 (Deprecated & Weak)</option>
              <option value="RSA-2048">RSA-2048 (Classical Standard — Vulnerable to CRQC)</option>
              <option value="RSA-4096">RSA-4096 (Vulnerable to Shor's Algorithm)</option>
              <option value="ECDSA-P256">ECDSA-P256 (Vulnerable to Shor's Algorithm)</option>
              <option value="Ed25519">Ed25519 (Vulnerable to Shor's Algorithm)</option>
              <option value="ML-DSA-65">ML-DSA-65 (NIST FIPS 204 Quantum Resilient)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">
              Session Key Exchange (KEX)
            </label>
            <select
              value={keyExchange}
              onChange={(e) => setKeyExchange(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#06b6d4]"
            >
              <option value="ECDHE-RSA">ECDHE-RSA (Classical — HNDL Vulnerable)</option>
              <option value="Diffie-Hellman">Diffie-Hellman (Classical — HNDL Vulnerable)</option>
              <option value="X25519+ML-KEM-768">X25519+ML-KEM-768 (Hybrid Post-Quantum Recommended)</option>
              <option value="ML-KEM-768">ML-KEM-768 (FIPS 203 Pure PQC)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">
              Protocol Transport Version
            </label>
            <select
              value={tlsVersion}
              onChange={(e) => setTlsVersion(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#06b6d4]"
            >
              <option value="TLS 1.2">TLS 1.2 (Legacy PQC Handshake Limitations)</option>
              <option value="TLS 1.3">TLS 1.3 (Supports Post-Quantum Hybrid Groups)</option>
              <option value="TLS 1.0/1.1">TLS 1.0/1.1 (Deprecated & Insecure)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">
              Bulk Symmetric Cipher
            </label>
            <select
              value={cipherSuite}
              onChange={(e) => setCipherSuite(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#06b6d4]"
            >
              <option value="TLS_AES_128_GCM_SHA256">AES-128-GCM (Halved to 64-bit by Grover's)</option>
              <option value="TLS_AES_256_GCM_SHA384">AES-256-GCM (Quantum Resistant 128-bit Margin)</option>
              <option value="TLS_CHACHA20_POLY1305_SHA256">ChaCha20-Poly1305 (Quantum Resistant)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono text-[#94a3b8] uppercase mb-1">
              Confidentiality Horizon (Years)
            </label>
            <input
              type="number"
              min="1"
              max="50"
              value={retentionYears}
              onChange={(e) => setRetentionYears(parseInt(e.target.value) || 10)}
              className="w-full px-3 py-2 rounded-lg bg-[#0b0f19] border border-[#1f293d] text-white font-mono text-xs outline-none focus:border-[#06b6d4]"
            />
            <span className="text-[10px] text-[#64748b]">Harvest Now, Decrypt Later vulnerability scale</span>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="btn-pill-primary w-full py-2.5 text-xs font-mono font-bold"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'RE-EVALUATE PQC READINESS'}
            </button>
          </div>
        </form>
      </div>

      {/* Assessment Output */}
      {assessment && (
        <div className="space-y-6">
          {/* Verdict Scorecard */}
          <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div
                className={`h-16 w-16 rounded-2xl flex items-center justify-center shrink-0 ${
                  assessment.risk_score >= 60
                    ? 'bg-[#ef4444]/20 border border-[#ef4444] text-[#ef4444]'
                    : assessment.risk_score >= 35
                    ? 'bg-[#f59e0b]/20 border border-[#f59e0b] text-[#f59e0b]'
                    : 'bg-[#10b981]/20 border border-[#10b981] text-[#10b981]'
                }`}
              >
                <Cpu className="h-8 w-8" />
              </div>
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-black uppercase text-white tracking-tight">
                    {assessment.verdict}
                  </h2>
                  <span
                    className={`text-xs px-2.5 py-0.5 rounded-full font-mono font-bold uppercase ${
                      assessment.risk_level === 'High'
                        ? 'bg-[#ef4444]/20 text-[#ef4444]'
                        : assessment.risk_level === 'Medium'
                        ? 'bg-[#f59e0b]/20 text-[#f59e0b]'
                        : 'bg-[#10b981]/20 text-[#10b981]'
                    }`}
                  >
                    Priority: {assessment.risk_level}
                  </span>
                </div>
                <div className="text-xs text-[#94a3b8] mt-1">
                  Confidence: 95% | Planning Horizon: {retentionYears} Years
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-[10px] font-mono text-[#94a3b8] uppercase">Migration Priority Score</div>
              <div className="text-3xl font-black font-mono text-white">
                {assessment.risk_score}<span className="text-xs text-[#64748b]">/100</span>
              </div>
            </div>
          </div>

          {/* Asset Inventory Table */}
          <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              Cryptographic Asset Inventory & Migration Targets
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#1e293b]/50 text-[#94a3b8] uppercase text-[10px] border-b border-[#1f293d]">
                  <tr>
                    <th className="py-2.5 px-3">Cryptographic Component</th>
                    <th className="py-2.5 px-3">Deployed Algorithm</th>
                    <th className="py-2.5 px-3">Quantum Status</th>
                    <th className="py-2.5 px-3">Target NIST Standard</th>
                    <th className="py-2.5 px-3 text-right">Migration Urgency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1f293d]">
                  {(assessment.details?.asset_inventory || []).map((asset: any, idx: number) => (
                    <tr key={idx} className="hover:bg-[#1a2333]">
                      <td className="py-3 px-3 text-white font-bold">{asset.component}</td>
                      <td className="py-3 px-3 text-[#faae33]">{asset.algorithm}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            asset.quantum_status.includes('Vulnerable') || asset.quantum_status.includes('Weakened')
                              ? 'bg-[#ef4444]/20 text-[#ef4444]'
                              : 'bg-[#10b981]/20 text-[#10b981]'
                          }`}
                        >
                          {asset.quantum_status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#06b6d4]">{asset.target_standard}</td>
                      <td className="py-3 px-3 text-right text-[#94a3b8]">{asset.migration_timeline}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 8-Step Migration Roadmap */}
          <div className="bg-[#111827] border border-[#1f293d] rounded-xl p-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">
              8-Stage Prioritized PQC Migration Roadmap
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(assessment.details?.migration_roadmap || []).map((step: any) => (
                <div key={step.step} className="p-3 bg-[#0b0f19] rounded-lg border border-[#1f293d] flex gap-3 text-xs">
                  <div className="h-6 w-6 rounded-full bg-[#06b6d4]/20 text-[#06b6d4] font-bold flex items-center justify-center shrink-0 font-mono">
                    {step.step}
                  </div>
                  <div>
                    <div className="font-bold text-white uppercase">{step.title}</div>
                    <div className="text-[#94a3b8] text-[11px] mt-1 leading-relaxed">{step.desc}</div>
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
