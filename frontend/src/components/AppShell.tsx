import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Home,
  Menu,
  MessageSquarePlus,
  Scale,
  X,
} from 'lucide-react';

interface AppShellProps {
  pageTitle: string;
  children: React.ReactNode;
  maxWidthClass?: string;
  brandName?: string;
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: Home, end: true },
  { to: '/know-your-rights', label: 'Know Your Rights', icon: BookOpen, end: false },
  { to: '/indian-laws', label: 'Indian Laws', icon: Scale, end: false },
];

export function AppShell({
  pageTitle,
  children,
  maxWidthClass = 'max-w-[1160px]',
  brandName = 'CivicShield',
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  const closeMobileSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-primary/40 z-30 lg:hidden"
          onClick={closeMobileSidebar}
          aria-hidden="true"
        />
      )}

      {/* Fixed Left Sidebar (248px) */}
      <aside
        aria-label="Primary Sidebar"
        className={`fixed inset-y-0 left-0 z-40 w-[260px] lg:w-[248px] min-h-screen bg-primary text-on-primary flex flex-col justify-between border-r border-primary transform transition-transform duration-surface-enter ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 lg:p-lg flex flex-col gap-lg">
          {/* Brand Header */}
          <div className="flex items-center justify-between">
            <Link
              to="/"
              onClick={closeMobileSidebar}
              className="flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-sage rounded"
            >
              <img
                src="/logo.jpg"
                alt={`${brandName} logo`}
                className="w-9 h-9 rounded object-cover border border-on-primary/20 bg-surface shrink-0"
              />
              <span className="font-headline text-headline-sm tracking-tight text-on-primary">
                {brandName}
              </span>
            </Link>
            <button
              type="button"
              className="lg:hidden text-on-primary/80 hover:text-on-primary p-xs rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-sage"
              aria-label="Close navigation"
              onClick={closeMobileSidebar}
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Primary Sidebar CTA */}
          <Link
            to="/consultation"
            onClick={closeMobileSidebar}
            className={`w-full inline-flex items-center justify-center gap-sm px-md py-sm rounded transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-sage ${
              location.pathname === '/consultation'
                ? 'bg-light-sage text-primary font-semibold'
                : 'bg-surface text-primary hover:bg-light-sage'
            }`}
          >
            <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
            <span className="font-label text-label-lg">New Consultation</span>
          </Link>

          {/* Navigation Menu */}
          <nav aria-label="Main navigation" className="flex flex-col gap-xs">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={closeMobileSidebar}
                className={({ isActive }) =>
                  `flex items-center gap-sm px-md py-sm rounded font-label text-label-lg transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-sage ${
                    isActive
                      ? 'bg-secondary text-on-primary'
                      : 'text-on-primary/80 hover:bg-secondary/60 hover:text-on-primary'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Bottom Citizen Info Footer */}
        <div className="p-5 lg:p-lg border-t border-on-primary/15">
          <p className="font-label text-label-sm text-on-primary/75">
            {brandName} • Indian Legal Assistant
          </p>
        </div>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[248px]">
        {/* Top Navigation Bar */}
        <header className="h-14 md:h-16 bg-background border-b border-border px-4 md:px-xl flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-border bg-surface text-on-surface hover:bg-subtle-bg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary shrink-0"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <Link to="/" className="lg:hidden flex items-center gap-2 shrink-0">
              <img
                src="/logo.jpg"
                alt={`${brandName} logo`}
                className="w-7 h-7 rounded object-cover border border-border bg-surface"
              />
              <span className="font-headline text-label-lg font-semibold text-primary">
                {brandName}
              </span>
            </Link>
            <span className="hidden lg:inline font-label text-label-lg text-on-surface truncate">
              {pageTitle}
            </span>
          </div>

          <span className="lg:hidden font-label text-label-sm text-text-secondary truncate max-w-[140px]">
            {pageTitle}
          </span>
        </header>

        {/* Main Content */}
        <main
          className={`flex-1 w-full ${maxWidthClass} mx-auto px-4 py-5 sm:px-6 md:px-xl md:py-xl pb-20 flex flex-col gap-5 md:gap-lg`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
