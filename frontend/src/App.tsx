import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SmoothCursor } from '@/components/ui/smooth-cursor';
import { AuthProvider } from '@/context/AuthContext';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AuthPage } from '@/pages/AuthPage';
import { LandingPage } from '@/pages/LandingPage';
import { AppShell } from '@/components/layout/AppShell';
import { Dashboard } from '@/pages/Dashboard';
import { UrlScanner } from '@/pages/UrlScanner';
import { EmailAnalyzer } from '@/pages/EmailAnalyzer';
import { FileAnalysis } from '@/pages/FileAnalysis';
import { IdentityMonitoring } from '@/pages/IdentityMonitoring';
import { AiAgent } from '@/pages/AiAgent';
import { ThreatIntelligence } from '@/pages/ThreatIntelligence';
import { PrivacyAnalyzer } from '@/pages/PrivacyAnalyzer';
import { QuantumReadiness } from '@/pages/QuantumReadiness';
import { Incidents } from '@/pages/Incidents';
import { Reports } from '@/pages/Reports';
import { AuditLogs } from '@/pages/AuditLogs';
import { Settings } from '@/pages/Settings';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <SmoothCursor />
        <BrowserRouter>
          <Routes>
            {/* Public Landing Page */}
            <Route path="/" element={<LandingPage />} />

            {/* JWT Authentication Portal */}
            <Route path="/login" element={<AuthPage />} />
            <Route path="/register" element={<AuthPage />} />

            {/* Authenticated SaaS SOC Shell Protected with JWT Claims */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <Dashboard />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/url-scanner"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <UrlScanner />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/email-analyzer"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <EmailAnalyzer />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/file-analysis"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <FileAnalysis />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/identity-monitoring"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <IdentityMonitoring />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <AiAgent />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/threat-intel"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <ThreatIntelligence />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/privacy-analyzer"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <PrivacyAnalyzer />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/quantum-readiness"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <QuantumReadiness />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/incidents"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <Incidents />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <Reports />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/audit-logs"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <AuditLogs />
                  </AppShell>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <AppShell>
                    <Settings />
                  </AppShell>
                </ProtectedRoute>
              }
            />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}
