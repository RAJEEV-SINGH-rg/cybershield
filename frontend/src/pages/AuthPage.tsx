import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Shield, Lock, Mail, User, Building, ArrowRight, CheckCircle2, AlertCircle, RefreshCw, KeyRound, Sparkles } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { TextRoll, Link001 } from '@/components/ui/skiper-ui';

export function AuthPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, register, quickDemoLogin, isAuthenticated } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [orgName, setOrgName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already authenticated, redirect to dashboard
  React.useEffect(() => {
    if (isAuthenticated) {
      const from = (location.state as any)?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        if (!fullName.trim() || !orgName.trim()) {
          throw new Error('Please fill out all required fields');
        }
        await register(fullName.trim(), email.trim(), password, orgName.trim());
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setLoading(true);
    try {
      await quickDemoLogin();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Demo authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans">
      {/* Background radial gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(var(--primary)_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none" />

      {/* Brand Top Header */}
      <div className="mb-6 flex flex-col items-center text-center">
        <Link to="/" className="flex items-center gap-2.5 mb-2 group">
          <div className="h-10 w-10 rounded-xl bg-[var(--primary)] flex items-center justify-center text-[var(--primary-foreground)] font-bold shadow-lg shadow-[var(--primary)]/20 group-hover:scale-105 transition-transform">
            <Shield className="h-6 w-6" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-[var(--foreground)] uppercase">
            CIPHERGUARD <span className="text-[var(--primary)]">AI</span>
          </span>
        </Link>
        <span className="text-xs text-[var(--muted-foreground)] font-mono uppercase tracking-widest">
          Adaptive SOC & Post-Quantum Cryptographic Defense
        </span>
      </div>

      {/* Auth Card */}
      <div className="w-full max-w-md bg-[var(--card)] border border-[var(--border)] rounded-2xl p-6 sm:p-8 shadow-2xl relative z-10">
        {/* Tab Toggle */}
        <div className="grid grid-cols-2 p-1 bg-[var(--muted)]/40 rounded-xl mb-6 border border-[var(--border)]">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mode === 'login'
                ? 'bg-[var(--card)] text-[var(--foreground)] shadow-xs'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            SIGN IN
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); }}
            className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              mode === 'register'
                ? 'bg-[var(--card)] text-[var(--foreground)] shadow-xs'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            CREATE ACCOUNT
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-4 p-3 rounded-xl bg-destructive/15 border border-destructive/30 text-destructive text-xs flex items-center gap-2 animate-shake">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* 1-Click Demo Analyst Access (Instant JWT Sandbox) */}
        <div className="mb-6 p-4 rounded-xl bg-[var(--primary)]/10 border border-[var(--primary)]/30 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-[var(--primary)]">
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> 1-CLICK INSTANT DEMO JWT
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--primary)]/20">PRE-SEEDED</span>
          </div>
          <p className="text-[11px] text-[var(--muted-foreground)]">
            Authenticate as Lead SOC Analyst (<code className="text-[var(--foreground)] font-mono">analyst@cipherguard.ai</code>) with pre-populated telemetry.
            <span className="block mt-1 text-[var(--muted-foreground)]/70">Password: <code className="text-[var(--primary)] font-mono">Analyst123!@#</code></span>
          </p>
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full mt-1 py-2 px-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold flex items-center justify-center gap-2 hover:brightness-110 active:scale-98 transition-all cursor-pointer shadow-md"
          >
            {loading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : 'Launch Live Analyst Workspace'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="relative flex py-2 items-center mb-4">
          <div className="flex-grow border-t border-[var(--border)]"></div>
          <span className="flex-shrink mx-3 text-[10px] font-mono uppercase text-[var(--muted-foreground)]">
            or continue with credentials
          </span>
          <div className="flex-grow border-t border-[var(--border)]"></div>
        </div>

        {/* Authentication Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-mono uppercase text-[var(--muted-foreground)] mb-1 font-semibold">
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Mercer"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-[var(--muted-foreground)] mb-1 font-semibold">
                  Organization / Company
                </label>
                <div className="relative">
                  <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
                  <input
                    type="text"
                    required
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                    placeholder="Nexus CyberDefense Labs"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-mono uppercase text-[var(--muted-foreground)] mb-1 font-semibold">
              Corporate / Security Email
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="analyst@cipherguard.ai"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase text-[var(--muted-foreground)] mb-1 font-semibold">
              Master Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted-foreground)]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold uppercase tracking-wider hover:brightness-110 active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
          >
            {loading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : mode === 'login' ? (
              <>
                <KeyRound className="h-4 w-4" /> Sign In to Secure Console
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" /> Create Analyst Account
              </>
            )}
          </button>
        </form>

        {/* Security Specifications Footer */}
        <div className="mt-6 pt-4 border-t border-[var(--border)] grid grid-cols-2 gap-2 text-[10px] font-mono text-[var(--muted-foreground)]">
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-emerald-400" /> RFC 7519 JWT Bearer
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Argon2id Password Hash
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-emerald-400" /> FIPS 203/204/205 Ready
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-emerald-400" /> Immutable Audit Trail
          </div>
        </div>
      </div>

      {/* Back to Public Home */}
      <div className="mt-4">
        <Link001 to="/" className="text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] font-mono">
          Return to CipherGuard Public Site
        </Link001>
      </div>
    </div>
  );
}
