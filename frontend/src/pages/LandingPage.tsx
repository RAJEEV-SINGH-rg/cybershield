import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield, Globe, Lock, Cpu, Bot, ArrowRight, CheckCircle2,
  AlertTriangle, Eye, Zap, Terminal, Sparkles, Database, FileSearch, Mail
} from 'lucide-react';
import { TextScramble } from '@/components/motion/text-scramble';
import { SmoothScroll } from '@/components/smooth-scroll';
import { api } from '@/lib/api';
import { TextRoll, Link001, Link005, SkiperArrowIcon } from '@/components/ui/skiper-ui';

const SCRAMBLE_PHRASES = [
  "ADAPTIVE CYBER DEFENSE",
  "POST-QUANTUM CRYPTOGRAPHY",
  "EXPLAINABLE THREAT ENGINE",
  "AUTONOMOUS SOC AGENT"
];

export function LandingPage() {
  const navigate = useNavigate();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [quickUrl, setQuickUrl] = useState('https://paypa1-security-verify.login-portal-auth.com/account/signin');
  const [quickScanLoading, setQuickScanLoading] = useState(false);
  const [quickScanResult, setQuickScanResult] = useState<any | null>(null);

  const handleQuickScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickUrl.trim()) return;
    setQuickScanLoading(true);
    try {
      const res = await api.scans.scanUrl(quickUrl.trim());
      setQuickScanResult(res);
    } catch (err: any) {
      alert(err.message || 'Scan failed');
    } finally {
      setQuickScanLoading(false);
    }
  };

  return (
    <SmoothScroll>
      <div className="min-h-screen bg-[#823513] text-[#faae33] selection:bg-[#faae33] selection:text-[#281006] relative overflow-hidden font-sans">
        {/* Subtle Botanical / Grid Watermark Layer */}
        <div className="absolute inset-0 bg-[radial-gradient(#faae33_1px,transparent_1px)] [background-size:36px_36px] opacity-10 pointer-events-none" />

        {/* Top Minimal Navigation Bar */}
        <header className="relative z-20 max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full border border-[#faae33] bg-[#402011] flex items-center justify-center text-[#faae33] shadow-md shadow-[#281006]/50">
              <Shield className="h-5 w-5" />
            </div>
            <span className="font-extrabold text-xl tracking-tight text-[#faae33] uppercase">
              CIPHERGUARD <span className="text-white">AI</span>
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-2">
            <Link to="/dashboard" className="btn-pill-ghost">
              <TextRoll>DASHBOARD</TextRoll>
            </Link>
            <Link to="/url-scanner" className="btn-pill-ghost">
              <TextRoll>URL SCANNER</TextRoll>
            </Link>
            <Link to="/quantum-readiness" className="btn-pill-ghost">
              <TextRoll>QUANTUM READY</TextRoll>
            </Link>
            <Link to="/agent" className="btn-pill-ghost">
              <TextRoll>AI AGENT</TextRoll>
            </Link>
            <Link to="/dashboard" className="btn-pill-primary ml-2 flex items-center gap-2">
              <TextRoll>LAUNCH DEMO SOC</TextRoll> <SkiperArrowIcon />
            </Link>
          </nav>
        </header>

        {/* Dotted Gold Divider */}
        <div className="dotted-divider-gold opacity-40 max-w-7xl mx-auto px-6" />

        {/* HERO SECTION — Maximalist Typographic Poster */}
        <section className="relative z-10 max-w-7xl mx-auto px-6 pt-16 pb-24 md:pt-24 md:pb-32 flex flex-col items-start justify-center">
          {/* Eyebrow */}
          <div className="flex items-center gap-3 mb-6">
            <span className="badge-heat">CRITICAL THREAT DEFENSE</span>
            <span className="text-xs tracking-widest text-[#faae33] uppercase font-mono">
              FIPS 203 / 204 / 205 NIST STANDARDS
            </span>
          </div>

          {/* Absurdly Large Display Headline */}
          <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-9xl font-black tracking-tighter leading-[0.88] uppercase text-[#faae33] mb-8 max-w-6xl">
            <TextScramble
              text={SCRAMBLE_PHRASES[phraseIndex]}
              className="text-[#faae33]"
            />
          </h1>

          <p className="text-lg md:text-2xl text-[#faae33]/90 max-w-3xl leading-relaxed mb-10 font-medium">
            Next-generation enterprise security engine pairing correlated multi-vector threat triage with
            NIST-standardized post-quantum cryptographic migration. Human approval for every defensive action.
          </p>

          {/* Interactive Hero Controls */}
          <div className="flex flex-wrap items-center gap-4 mb-16">
            <Link to="/dashboard" className="btn-pill-primary text-sm px-8 py-3.5 shadow-xl flex items-center gap-2">
              <TextRoll>ENTER SECURITY WORKSPACE</TextRoll> <SkiperArrowIcon />
            </Link>
            <button
              onClick={() => setPhraseIndex((phraseIndex + 1) % SCRAMBLE_PHRASES.length)}
              className="btn-pill-ghost text-sm px-6 py-3.5"
            >
              <TextRoll>CYCLE MISSION VECTOR</TextRoll>
            </button>
            <Link to="/quantum-readiness" className="btn-pill-ghost text-sm px-6 py-3.5">
              <TextRoll>ASSESS PQC POSTURE</TextRoll>
            </Link>
          </div>

          {/* LIVE QUICK SCANNER POSTER CARD */}
          <div className="w-full bg-[#402011] border border-[#6b2e12] rounded-2xl p-6 md:p-10 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-[#d1255c] text-white text-[11px] font-mono uppercase px-4 py-1.5 rounded-bl-xl font-bold tracking-wider">
              REAL-TIME STATIC & HEURISTIC ENGINE
            </div>

            <div className="max-w-2xl mb-6">
              <h2 className="text-2xl md:text-3xl font-extrabold text-[#faae33] uppercase tracking-tight mb-2">
                <TextRoll>TEST THREAT ARTIFACT</TextRoll>
              </h2>
              <p className="text-xs md:text-sm text-[#faae33]/70">
                Submit any target to verify SSRF guards, IDN homoglyph punycode attacks, typosquatting, and credential lures.
              </p>
            </div>

            <form onSubmit={handleQuickScan} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={quickUrl}
                onChange={(e) => setQuickUrl(e.target.value)}
                placeholder="Enter URL to analyze (e.g. https://...)"
                className="input-pill flex-1 font-mono text-sm border-[#6b2e12] focus:border-[#faae33]"
              />
              <button
                type="submit"
                disabled={quickScanLoading}
                className="btn-pill-primary whitespace-nowrap"
              >
                {quickScanLoading ? 'ANALYZING...' : 'DISSECT DESTINATION'}
              </button>
            </form>

            {/* Quick Result Preview */}
            {quickScanResult && (
              <div className="mt-6 pt-6 border-t border-[#6b2e12] bg-[#281006] rounded-xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-mono font-bold uppercase ${
                        quickScanResult.risk_level === 'Critical' || quickScanResult.risk_level === 'High'
                          ? 'bg-[#d1255c] text-white'
                          : 'bg-[#faae33] text-[#281006]'
                      }`}
                    >
                      {quickScanResult.risk_level} RISK ({quickScanResult.risk_score}/100)
                    </span>
                    <span className="text-sm font-bold text-white uppercase tracking-wider">
                      {quickScanResult.verdict}
                    </span>
                  </div>
                  <Link
                    to={`/url-scanner`}
                    className="text-xs text-[#faae33] hover:underline flex items-center gap-1 font-mono"
                  >
                    Open Deep Forensic View <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="space-y-2">
                  {quickScanResult.findings?.map((f: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-[#faae33]/90">
                      <AlertTriangle className="h-4 w-4 text-[#d1255c] shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-white font-mono">{f.threat_category}:</strong> {f.evidence}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Dotted Gold Divider */}
        <div className="dotted-divider-gold opacity-40 max-w-7xl mx-auto px-6" />

        {/* STICKY INTERACTIVE POSTER SECTIONS */}
        <section className="relative z-10 max-w-7xl mx-auto px-6 py-24">
          <div className="mb-16">
            <span className="badge-heat mb-3">DEFENSIVE CAPABILITIES</span>
            <h2 className="text-4xl sm:text-6xl font-black uppercase text-[#faae33] tracking-tighter">
              FULL-SPECTRUM ADAPTIVE TRIAGE
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Capability 1 */}
            <div className="bg-[#402011] border border-[#6b2e12] rounded-xl p-8 hover:border-[#faae33] transition-all">
              <div className="h-12 w-12 rounded-full border border-[#faae33] bg-[#281006] flex items-center justify-center text-[#faae33] mb-6">
                <Globe className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight text-[#faae33] mb-3">
                Intelligent URL & SSRF Guard
              </h3>
              <p className="text-sm text-[#faae33]/80 leading-relaxed mb-6">
                Deterministic IP boundary validation prevents Server-Side Request Forgery against private RFC 1918 networks and cloud metadata endpoints. Detects homoglyph punycode and brand lookalikes.
              </p>
              <Link to="/url-scanner" className="text-xs font-bold uppercase tracking-wider text-[#faae33] hover:underline flex items-center gap-1 font-mono">
                Launch Scanner <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* Capability 2 */}
            <div className="bg-[#402011] border border-[#6b2e12] rounded-xl p-8 hover:border-[#faae33] transition-all">
              <div className="h-12 w-12 rounded-full border border-[#faae33] bg-[#281006] flex items-center justify-center text-[#faae33] mb-6">
                <Cpu className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight text-[#faae33] mb-3">
                NIST Post-Quantum Migration
              </h3>
              <p className="text-sm text-[#faae33]/80 leading-relaxed mb-6">
                Assess classical cryptography vulnerable to Shor's and Grover's algorithms. Evaluates FIPS 203 (ML-KEM), FIPS 204 (ML-DSA), and FIPS 205 (SLH-DSA) to neutralize Harvest Now, Decrypt Later threats.
              </p>
              <Link to="/quantum-readiness" className="text-xs font-bold uppercase tracking-wider text-[#faae33] hover:underline flex items-center gap-1 font-mono">
                Inspect PQC Roadmap <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* Capability 3 */}
            <div className="bg-[#402011] border border-[#6b2e12] rounded-xl p-8 hover:border-[#faae33] transition-all">
              <div className="h-12 w-12 rounded-full border border-[#faae33] bg-[#281006] flex items-center justify-center text-[#faae33] mb-6">
                <Bot className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight text-[#faae33] mb-3">
                Approval-Gated AI Agent
              </h3>
              <p className="text-sm text-[#faae33]/80 leading-relaxed mb-6">
                Controlled autonomous SOC investigator correlates telemetry across mail, files, and identity. Proposes rollback plans and requires explicit human authorization for high-impact blocking.
              </p>
              <Link to="/agent" className="text-xs font-bold uppercase tracking-wider text-[#faae33] hover:underline flex items-center gap-1 font-mono">
                Engage Security Agent <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* Capability 4 */}
            <div className="bg-[#402011] border border-[#6b2e12] rounded-xl p-8 hover:border-[#faae33] transition-all">
              <div className="h-12 w-12 rounded-full border border-[#faae33] bg-[#281006] flex items-center justify-center text-[#faae33] mb-6">
                <Mail className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight text-[#faae33] mb-3">
                Email Phishing & BEC Analyzer
              </h3>
              <p className="text-sm text-[#faae33]/80 leading-relaxed mb-6">
                Safe .eml parsing without executing embedded payloads. Evaluates display-name spoofing, sender mismatches, credential harvesting lures, and RFC 7208/6376 SPF/DKIM/DMARC headers.
              </p>
              <Link to="/email-analyzer" className="text-xs font-bold uppercase tracking-wider text-[#faae33] hover:underline flex items-center gap-1 font-mono">
                Analyze Phishing <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* Capability 5 */}
            <div className="bg-[#402011] border border-[#6b2e12] rounded-xl p-8 hover:border-[#faae33] transition-all">
              <div className="h-12 w-12 rounded-full border border-[#faae33] bg-[#281006] flex items-center justify-center text-[#faae33] mb-6">
                <FileSearch className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight text-[#faae33] mb-3">
                Static Binary & File Triage
              </h3>
              <p className="text-sm text-[#faae33]/80 leading-relaxed mb-6">
                Verifies magic byte headers against extensions, detects double-extension masquerading (e.g. pdf.exe), inspects safe compressed archives, and calculates SHA-256 signatures with zero execution.
              </p>
              <Link to="/file-analysis" className="text-xs font-bold uppercase tracking-wider text-[#faae33] hover:underline flex items-center gap-1 font-mono">
                Inspect File <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* Capability 6 */}
            <div className="bg-[#402011] border border-[#6b2e12] rounded-xl p-8 hover:border-[#faae33] transition-all">
              <div className="h-12 w-12 rounded-full border border-[#faae33] bg-[#281006] flex items-center justify-center text-[#faae33] mb-6">
                <Lock className="h-6 w-6" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tight text-[#faae33] mb-3">
                Privacy & Secret Redaction
              </h3>
              <p className="text-sm text-[#faae33]/80 leading-relaxed mb-6">
                Detects leaked API tokens (OpenAI, AWS, GitHub), database strings, SSNs, and credit cards. Generates instant masked previews and downloadable redacted documents for GDPR/PCI compliance.
              </p>
              <Link to="/privacy-analyzer" className="text-xs font-bold uppercase tracking-wider text-[#faae33] hover:underline flex items-center gap-1 font-mono">
                Scan Secrets <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </div>
        </section>

        {/* Dotted Gold Divider */}
        <div className="dotted-divider-gold opacity-40 max-w-7xl mx-auto px-6" />

        {/* POSTER FOOTER CALL TO ACTION */}
        <section className="relative z-10 max-w-7xl mx-auto px-6 py-28 text-center">
          <span className="badge-heat mb-4">PRODUCTION READY PLATFORM</span>
          <h2 className="text-5xl sm:text-7xl font-black uppercase text-[#faae33] tracking-tighter leading-none mb-6">
            EVIDENCE-BASED CYBER DEFENSE
          </h2>
          <p className="text-lg text-[#faae33]/80 max-w-2xl mx-auto mb-10">
            No unexplained black-box AI scores. Every finding links to observable indicators, RFC standards, and deterministic proof.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/dashboard" className="btn-pill-primary px-10 py-4 text-base font-bold shadow-2xl">
              ENTER APPLICATION DASHBOARD
            </Link>
            <Link to="/reports" className="btn-pill-ghost px-8 py-4 text-base">
              DOWNLOAD SAMPLE SOC REPORT
            </Link>
          </div>
        </section>

        {/* Micro-Copy Footer */}
        <footer className="border-t border-[#6b2e12] py-8 px-6 text-center text-xs font-mono text-[#faae33]/60 bg-[#281006]">
          CIPHERGUARD AI &copy; 2026. ADAPTIVE CYBER DEFENSE & QUANTUM-READY SECURITY PLATFORM. ALL RIGHTS RESERVED.
        </footer>
      </div>
    </SmoothScroll>
  );
}
