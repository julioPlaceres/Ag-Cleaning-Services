import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  MapPin,
  Images,
  Calculator,
  User,
  SlidersHorizontal,
  Menu,
  X,
  Phone,
  Mail,
  LogOut,
  CheckCircle2,
  AlertCircle,
  Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BUSINESS_INFO } from '../services/seedData';
import { OfflineBanner } from './OfflineBanner';
import { PWAInstallButton } from './PWAInstallButton';
import { AuthModal } from './AuthModal';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, isOwner, isAuthenticated, openAuthModal, logout, toasts, dismissToast } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/locations', label: 'Locations', icon: MapPin },
    { to: '/gallery', label: 'Gallery', icon: Images },
    { to: '/calculator', label: 'Calculator', icon: Calculator },
    isOwner
      ? { to: '/settings', label: 'Settings', icon: SlidersHorizontal }
      : { to: '/profile', label: isAuthenticated ? 'Profile' : 'Account', icon: User },
  ];

  const desktopLinkClass = ({ isActive }: { isActive: boolean }) =>
    `whitespace-nowrap shrink-0 text-sm font-medium transition-colors pb-0.5 ${
      isActive
        ? 'text-[#0284C7] border-b-2 border-[#38B6FF]'
        : 'text-[#4B5563] hover:text-[#111827]'
    }`;

  return (
    <div className="flex min-h-screen w-full max-w-full flex-col overflow-x-clip bg-[#F8FAFC] text-[#111827]">
      {/* Sticky Top Header (Desktop 3-zone contract; Compact 56px Mobile top bar) */}
      <header className="sticky top-0 inset-x-0 z-30 w-full max-w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-14 md:h-16 max-w-6xl items-center justify-between gap-3 lg:gap-6 px-4 sm:px-6">
          {/* Zone 1: Brand logo only */}
          <Link
            to="/"
            aria-label="AG Organizing & Cleaning Services LLC — Home"
            className="flex items-center shrink-0"
          >
            <img
              src="/logo.png"
              alt="AG Organizing & Cleaning Services LLC"
              className="h-10 sm:h-12 w-auto object-contain shrink-0"
            />
          </Link>

          {/* Zone 2: Desktop Navigation Links */}
          <nav aria-label="Main navigation" className="hidden md:flex items-center gap-4 lg:gap-6">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={desktopLinkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Desktop Phone + Primary CTA / Compact Drawer Trigger (Mobile) */}
          <div className="hidden md:flex items-center gap-3 lg:gap-4 shrink-0">
            <a
              href={BUSINESS_INFO.phoneHref}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#111827] hover:text-[#0284C7] transition-colors whitespace-nowrap shrink-0"
            >
              <Phone className="h-4 w-4 text-[#FF49B8] shrink-0" aria-hidden="true" />
              <span>{BUSINESS_INFO.phone}</span>
            </a>
            <Link
              to="/calculator"
              className="rounded-xl bg-[#38B6FF] px-4 py-2 text-sm font-bold text-[#0F172A] hover:bg-[#22a8f5] transition-colors whitespace-nowrap shrink-0"
            >
              Get an Estimate
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
            aria-expanded={drawerOpen}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#111827] hover:bg-slate-100 md:hidden cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Subtle Connectivity Strip */}
      <OfflineBanner />

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Mobile menu">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 flex w-72 max-w-[85vw] flex-col overflow-y-auto bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <Link
                to="/"
                onClick={() => setDrawerOpen(false)}
                aria-label="AG Organizing & Cleaning Services LLC — Home"
                className="flex items-center shrink-0"
              >
                <img
                  src="/logo.png"
                  alt="AG Organizing & Cleaning Services LLC"
                  className="h-10 w-auto object-contain shrink-0"
                />
              </Link>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Mobile menu links" className="mt-4 flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.to === '/'
                    ? location.pathname === '/'
                    : location.pathname.startsWith(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-[#38B6FF]/15 text-[#0284C7]'
                        : 'text-[#111827] hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {item.label}
                  </Link>
                );
              })}
              {isOwner && (
                <Link
                  to="/profile"
                  onClick={() => setDrawerOpen(false)}
                  className="flex min-h-[44px] items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#111827] hover:bg-slate-100"
                >
                  <User className="h-4 w-4" aria-hidden="true" />
                  Customer Profile View
                </Link>
              )}
            </nav>

            <div className="mt-6 space-y-3 border-t border-slate-200 pt-5">
              <a
                href={BUSINESS_INFO.phoneHref}
                className="flex min-h-[44px] items-center gap-2.5 rounded-xl bg-slate-100 px-3.5 py-2.5 text-sm font-semibold text-[#111827]"
              >
                <Phone className="h-4 w-4 text-[#FF49B8]" aria-hidden="true" />
                {BUSINESS_INFO.phone}
              </a>

              <PWAInstallButton className="w-full" />

              {isAuthenticated ? (
                <div className="rounded-xl border border-slate-200 p-3">
                  <p className="text-xs text-[#4B5563]">Signed in as</p>
                  <p className="truncate text-sm font-semibold text-[#111827]">{user?.name}</p>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setDrawerOpen(false);
                    }}
                    className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    openAuthModal();
                  }}
                  className="w-full min-h-[44px] rounded-xl bg-[#FF49B8] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#e838a5] transition-colors"
                >
                  Sign In with Google
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="w-full max-w-full min-w-0 flex-1 pb-20 md:pb-0">{children}</main>

      {/* Dark Charcoal Footer (#222222) */}
      <footer className="w-full max-w-full bg-[#222222] text-slate-200 pb-24 md:pb-0">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
            {/* Brand & Phone */}
            <div className="min-w-0 space-y-4">
              <div className="inline-flex items-center rounded-2xl bg-white p-2.5 shadow-sm">
                <img
                  src="/logo.png"
                  alt="AG Organizing & Cleaning Services LLC"
                  className="h-16 w-auto object-contain"
                />
              </div>
              <p className="font-display text-lg font-extrabold tracking-tight text-white">
                <span className="text-[#38B6FF]">AG</span> Organizing &amp; Cleaning Services LLC
              </p>
              <p className="text-sm leading-relaxed text-slate-300">
                Family-owned residential and commercial cleaning and organizing across Syracuse and Upstate New York.
              </p>
              <div className="flex flex-col items-start gap-2">
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="inline-flex items-center gap-2 text-base font-bold text-[#38B6FF] hover:underline"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#FF49B8]" aria-hidden="true" />
                  {BUSINESS_INFO.phone}
                </a>
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-[#38B6FF] break-all transition-colors"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#FF49B8]" aria-hidden="true" />
                  {BUSINESS_INFO.email}
                </a>
              </div>
              <div className="pt-1">
                <PWAInstallButton variant="dark" />
              </div>
            </div>

            {/* Hours */}
            <div>
              <h3 className="font-display text-sm font-bold text-white">Business Hours</h3>
              <dl className="mt-4 space-y-2 text-sm">
                {BUSINESS_INFO.hours.map((row) => (
                  <div key={row.days} className="flex justify-between gap-4 border-b border-white/10 pb-1.5">
                    <dt className="text-slate-300">{row.days}</dt>
                    <dd className="font-medium text-white tabular-nums">{row.time}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Explore */}
            <div>
              <h3 className="font-display text-sm font-bold text-white">Explore</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
                <li>
                  <Link to="/" className="hover:text-[#38B6FF] transition-colors">
                    Home &amp; Services
                  </Link>
                </li>
                <li>
                  <Link to="/calculator" className="hover:text-[#38B6FF] transition-colors">
                    Instant Quote Calculator
                  </Link>
                </li>
                <li>
                  <Link to="/locations" className="hover:text-[#38B6FF] transition-colors">
                    Syracuse Service Areas
                  </Link>
                </li>
                <li>
                  <Link to="/gallery" className="hover:text-[#38B6FF] transition-colors">
                    Work Gallery
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="hover:text-[#38B6FF] transition-colors">
                    Customer Portal
                  </Link>
                </li>
                {isOwner && (
                  <li>
                    <Link to="/settings" className="text-[#FF49B8] hover:underline">
                      Owner Dashboard
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            {/* Connect / Socials */}
            <div>
              <h3 className="font-display text-sm font-bold text-white">Follow Our Work</h3>
              <p className="mt-4 text-sm text-slate-300">
                Before-and-after transformations, organizing tips, and seasonal openings in Central NY.
              </p>
              <div className="mt-4 flex items-center gap-3">
                <a
                  href={BUSINESS_INFO.socials.facebook}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="AG Cleaning on Facebook"
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-[#38B6FF] hover:text-[#0F172A] transition-colors"
                >
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.5c0-.9.3-1.6 1.6-1.6h1.7V3c-.3 0-1.3-.1-2.5-.1-2.5 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V21h3.3z" />
                  </svg>
                </a>
                <a
                  href={BUSINESS_INFO.socials.instagram}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="AG Cleaning on Instagram"
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-[#FF49B8] transition-colors"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                  </svg>
                </a>
                <a
                  href={BUSINESS_INFO.socials.tiktok}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="AG Cleaning on TikTok"
                  className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-[#38B6FF] hover:text-[#0F172A] transition-colors"
                >
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19.3 6.7a4.6 4.6 0 0 1-3-1.1 4.6 4.6 0 0 1-1.6-3.1h-3.1v12.8a2.7 2.7 0 1 1-2.7-2.7c.3 0 .6 0 .8.1V9.5a5.8 5.8 0 1 0 5 5.8V8.8a7.6 7.6 0 0 0 4.6 1.5V6.7z" />
                  </svg>
                </a>
              </div>
              <div className="mt-5">
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={logout}
                    className="inline-flex items-center gap-2 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Sign out ({user?.name})
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => openAuthModal()}
                    className="text-xs font-semibold text-[#38B6FF] hover:underline cursor-pointer"
                  >
                    Sign In with Google
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} AG Organizing &amp; Cleaning Services LLC. All rights reserved.</p>
            <p>Serving Syracuse, Liverpool, Manlius, Cazenovia &amp; Upstate New York</p>
          </div>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Tab Bar (h-16 = 64px; combined with 56px top bar = 120px < 15% of 844px) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-0 inset-x-0 z-40 w-full max-w-full border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden pb-safe"
      >
        <div className="grid h-16 grid-cols-5 items-center">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex min-h-[44px] min-w-0 flex-col items-center justify-center gap-1 transition-colors ${
                  active ? 'text-[#0284C7]' : 'text-[#4B5563]'
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${active ? 'text-[#FF49B8]' : ''}`}
                  aria-hidden="true"
                />
                <span className="truncate text-[11px] font-semibold tracking-tight leading-none">
                  {item.label === 'Calculator' ? 'Quote' : item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Accessible Toast Notifications */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 left-4 right-4 z-50 flex max-w-sm flex-col gap-2 sm:left-auto md:bottom-6"
      >
        {toasts.map((toast: { id: string; message: string; type: string }) => (
          <div
            key={toast.id}
            className="pointer-events-auto flex items-center gap-2.5 rounded-xl bg-[#111827] px-4 py-3 text-sm font-medium text-white shadow-lg"
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#38B6FF]" aria-hidden="true" />
            ) : toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#FF49B8]" aria-hidden="true" />
            ) : (
              <Info className="h-4 w-4 shrink-0 text-[#38B6FF]" aria-hidden="true" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <AuthModal />
    </div>
  );
};
