import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Shield, RefreshCw } from 'lucide-react';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, token } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex flex-col items-center justify-center gap-3 font-sans">
        <div className="h-12 w-12 rounded-xl bg-[var(--primary)] flex items-center justify-center text-[var(--primary-foreground)] shadow-xl animate-pulse">
          <Shield className="h-6 w-6" />
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-[var(--primary)]">
          <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Verifying JWT Security Claims...
        </div>
      </div>
    );
  }

  if (!isAuthenticated && !token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
