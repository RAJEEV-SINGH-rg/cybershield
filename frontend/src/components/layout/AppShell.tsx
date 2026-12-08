import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Shield, Globe, Mail, FileSearch, UserCheck, Bot, Database, EyeOff,
  Cpu, AlertTriangle, FileText, History, Settings, Bell,
  Menu, X, LogOut, ChevronRight, ExternalLink
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { SkiperMenuIcon, ThemeToggleButton, TextRoll, Link005 } from '@/components/ui/skiper-ui';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const navItems = [
    { label: 'Overview', path: '/dashboard', icon: Shield },
    { label: 'URL Scanner', path: '/url-scanner', icon: Globe },
    { label: 'Email Analyzer', path: '/email-analyzer', icon: Mail },
    { label: 'File Analysis', path: '/file-analysis', icon: FileSearch },
    { label: 'Identity & Login', path: '/identity-monitoring', icon: UserCheck },
    { label: 'AI Security Agent', path: '/agent', icon: Bot, badge: 'Active' },
    { label: 'Threat Intel', path: '/threat-intel', icon: Database },
    { label: 'Privacy Analyzer', path: '/privacy-analyzer', icon: EyeOff },
    { label: 'Quantum Readiness', path: '/quantum-readiness', icon: Cpu, badge: 'PQC' },
    { label: 'Incidents & Alerts', path: '/incidents', icon: AlertTriangle },
    { label: 'Reports', path: '/reports', icon: FileText },
    { label: 'Audit Logs', path: '/audit-logs', icon: History },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  useEffect(() => {
    fetchNotifications();
  }, [location.pathname]);

  const fetchNotifications = async () => {
    try {
      const data = await api.settings.getNotifications();
      setNotifications(data || []);
      setUnreadCount((data || []).filter((n: any) => !n.is_read).length);
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.settings.markAllNotificationsRead();
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch {
      // ignore
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const currentNavItem = navItems.find(item => item.path === location.pathname);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] flex flex-col md:flex-row font-sans">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 z-40 h-screen w-64 bg-[var(--sidebar)] border-r border-[var(--sidebar-border)] flex flex-col transition-transform duration-200 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-4 border-b border-[var(--sidebar-border)] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-[var(--primary)] flex items-center justify-center text-[var(--primary-foreground)] font-bold shadow-md">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-[var(--foreground)] block">
                <TextRoll>CipherGuard AI</TextRoll>
              </span>
              <span className="text-[10px] text-[var(--muted-foreground)] uppercase tracking-wider block font-mono">
                Zen SOC & PQC Defense
              </span>
            </div>
          </Link>
          <button
            className="md:hidden text-[var(--muted-foreground)] hover:text-[var(--foreground)] p-1"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[var(--card)] text-[var(--primary)] font-semibold border-l-2 border-[var(--primary)] shadow-xs'
                    : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--card)]/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`h-4 w-4 ${isActive ? 'text-[var(--primary)]' : 'text-[var(--muted-foreground)]'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono uppercase font-bold ${
                      item.badge === 'Active'
                        ? 'bg-[var(--primary)]/15 text-[var(--primary)]'
                        : 'bg-[#faae33]/20 text-[#faae33]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* User / Workspace Footer */}
        <div className="p-3 border-t border-[var(--sidebar-border)] bg-[var(--card)]/40">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 min-w-0">
              <div className="h-7 w-7 rounded-full bg-[var(--primary)]/20 border border-[var(--border)] flex items-center justify-center text-xs font-bold text-[var(--primary)] shrink-0">
                {user?.full_name?.slice(0, 2).toUpperCase() || 'AG'}
              </div>
              <div className="truncate min-w-0">
                <div className="text-xs font-medium text-[var(--foreground)] truncate">{user?.full_name || 'Analyst'}</div>
                <div className="text-[10px] text-[var(--muted-foreground)] truncate">{user?.role || 'Security Analyst'}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="text-[var(--muted-foreground)] hover:text-[var(--destructive)] p-1.5 rounded-md hover:bg-[var(--card)] transition-colors shrink-0 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center justify-between text-[11px] text-[var(--muted-foreground)] pt-1">
            <span>Zen SOC Workspace</span>
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)] animate-pulse"></span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-[var(--background)]/90 backdrop-blur-md border-b border-[var(--border)] px-4 md:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="md:hidden">
              <SkiperMenuIcon
                isOpen={sidebarOpen}
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              />
            </div>
            <div className="flex items-center gap-2 text-sm text-[var(--muted-foreground)]">
              <Link to="/dashboard" className="hover:text-[var(--foreground)] font-medium">CipherGuard</Link>
              <ChevronRight className="h-3.5 w-3.5 text-[var(--muted-foreground)]/60" />
              <span className="text-[var(--foreground)] font-semibold">{currentNavItem?.label || 'Security'}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Demo Mode Badge */}
            <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-[var(--primary)]/10 text-[var(--primary)] border border-[var(--primary)]/25">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)] animate-ping" />
              DEMO MODE (Safe Sandbox)
            </div>

            {/* SkiperUI Theme Toggle Button */}
            <ThemeToggleButton />

            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative p-2 rounded-lg bg-[var(--card)] border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--primary)] transition-all cursor-pointer"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-[var(--destructive)] text-[var(--destructive-foreground)] text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Menu */}
              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 md:w-96 rounded-xl bg-[var(--card)] border border-[var(--border)] shadow-2xl p-4 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-[var(--border)]">
                    <div className="font-semibold text-sm text-[var(--foreground)]">Security Notifications</div>
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-xs text-[var(--primary)] hover:underline"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-[var(--border)] py-1">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-xs text-[var(--muted-foreground)]">
                        No active security notifications.
                      </div>
                    ) : (
                      notifications.slice(0, 5).map((notif) => (
                        <div
                          key={notif.id}
                          className={`py-2.5 px-1 text-xs ${notif.is_read ? 'opacity-60' : 'opacity-100'}`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-[var(--foreground)]">{notif.title}</span>
                            <span
                              className={`text-[9px] px-1.5 py-0.5 rounded font-mono uppercase font-bold ${
                                notif.severity === 'Critical'
                                  ? 'bg-[var(--destructive)]/20 text-[var(--destructive)]'
                                  : notif.severity === 'High'
                                  ? 'bg-[#f97316]/20 text-[#f97316]'
                                  : 'bg-[var(--primary)]/20 text-[var(--primary)]'
                              }`}
                            >
                              {notif.severity}
                            </span>
                          </div>
                          <p className="text-[var(--muted-foreground)] mt-1 line-clamp-2">{notif.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="pt-2 border-t border-[var(--border)] text-center flex justify-center">
                    <Link005
                      to="/incidents"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs text-[var(--primary)] font-mono"
                    >
                      View all incidents
                    </Link005>
                  </div>
                </div>
              )}
            </div>

            {/* Public Landing Link */}
            <Link
              to="/"
              className="text-xs px-3 py-1.5 rounded-lg border border-[var(--border)] text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:border-[var(--primary)] transition-colors"
            >
              Public Site
            </Link>
          </div>
        </header>

        {/* Page Content Body */}
        <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
