import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  SlidersHorizontal,
  LogOut,
  Menu,
  X,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { OrynLogo } from '../components/common/OrynLogo';
import { useAuth } from '../contexts/AuthContext';
import { useAccessibility } from '../contexts/AccessibilityContext';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { settings } = useAccessibility();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/accessibility', label: 'Accessibility', icon: SlidersHorizontal },
  ];

  // If inside a workspace route (/workspaces/:id/...), show workspace sub-navigation
  const wsMatch = location.pathname.match(/^\/workspaces\/([^/]+)/);
  const workspaceId = wsMatch?.[1];

  const workspaceItems = workspaceId
    ? [
        { to: `/workspaces/${workspaceId}`, label: 'Overview & Material', end: true },
        { to: `/workspaces/${workspaceId}/graph`, label: 'Concept Graph', end: false },
        { to: `/workspaces/${workspaceId}/assessment`, label: 'Diagnostic', end: false },
        { to: `/workspaces/${workspaceId}/gap-report`, label: 'Gap Report', end: false },
        { to: `/workspaces/${workspaceId}/learning-path`, label: 'Learning Path', end: false },
        { to: `/workspaces/${workspaceId}/progress`, label: 'Progress', end: false },
      ]
    : [];

  return (
    <div className="min-h-screen bg-oryn-soft flex flex-col lg:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:bg-oryn-navy focus:text-white focus:rounded-lg"
      >
        Skip to main content
      </a>

      {/* Mobile Top Header */}
      <header className="lg:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-oryn-border sticky top-0 z-30">
        <Link to="/dashboard" aria-label="ORYN Dashboard">
          <OrynLogo size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="p-2 rounded-lg text-oryn-navy hover:bg-oryn-soft"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-oryn-border lg:min-h-screen justify-between`}
      >
        <div className="p-5 space-y-6">
          <div className="hidden lg:flex items-center justify-between">
            <Link to="/dashboard" aria-label="ORYN Dashboard">
              <OrynLogo />
            </Link>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-oryn-navy text-white'
                        : 'text-oryn-slate hover:text-oryn-navy hover:bg-oryn-soft'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {workspaceItems.length > 0 && (
            <div className="pt-4 border-t border-oryn-border">
              <div className="px-3 mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-oryn-slate">
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Workspace</span>
              </div>
              <nav className="space-y-1" aria-label="Workspace Navigation">
                {workspaceItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-oryn-blue border border-blue-200'
                          : 'text-oryn-slate hover:text-oryn-navy hover:bg-oryn-soft'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                ))}
              </nav>
            </div>
          )}
        </div>

        <div className="p-4 border-t border-oryn-border space-y-3">
          {user && (
            <div className="px-2 py-1.5">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-oryn-navy truncate">
                  {user.name}
                </p>
                {user.isGuest && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    <Sparkles className="w-2.5 h-2.5" aria-hidden="true" />
                    Demo
                  </span>
                )}
              </div>
              <p className="text-xs text-oryn-slate truncate">{user.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-oryn-slate hover:text-red-700 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main id="main-content" className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <div
          className={
            settings.readableWidth ? 'max-w-5xl mx-auto' : 'max-w-7xl mx-auto'
          }
        >
          {children}
        </div>
      </main>
    </div>
  );
}
