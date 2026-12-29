import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Film, MapPin, Box, Ticket, User, LogOut, Menu, X } from 'lucide-react';
import { AppRoute, DemoUser } from '../types/cinema';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  bookingCount: number;
  user: DemoUser | null;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  route,
  onNavigate,
  bookingCount,
  user,
  onLogout,
}) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: {
    id: string;
    label: string;
    target: AppRoute;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'home', label: 'Home', target: 'home', icon: Home },
    { id: 'movies', label: 'Movies', target: 'movies', icon: Film },
    { id: 'cinemas', label: 'Cinemas', target: 'cinemas', icon: MapPin },
    { id: 'seats', label: '3D Hall', target: 'seats', icon: Box },
    { id: 'bookings', label: 'Bookings', target: 'bookings', icon: Ticket },
  ];

  const handleNav = (target: AppRoute) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="no-print fixed top-0 left-0 right-0 z-[60] px-3 pt-2.5 sm:px-6 sm:pt-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        {/* Cinevo brand pill */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2 rounded-full border border-[#FF6A00]/25 bg-[#141417]/80 px-3.5 py-2 backdrop-blur-2xl transition hover:border-[#FF6A00]/60 sm:px-4"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-[#FF6A00]/35 bg-[#FF6A00]/15">
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" aria-hidden="true">
              <path
                d="M16 7 A6.5 6.5 0 1 0 16 17"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="15.5" cy="12" r="1.7" fill="#FF6A00" />
            </svg>
          </span>
          <span className="font-sans text-sm font-semibold tracking-wide text-white">
            Cinevo
          </span>
        </button>

        {/* Center Blaze Orange SPOTLIGHT Dock Bar (Desktop & Tablet) */}
        <nav
          aria-label="Primary navigation"
          onMouseLeave={() => setHoveredId(null)}
          className="relative hidden items-center rounded-full border border-white/15 bg-[#141417]/80 px-2 py-1 backdrop-blur-2xl shadow-[0_14px_40px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.09)] md:flex"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.target === route;
            const isLit = hoveredId ? hoveredId === item.id : isActive;
            return (
              <button
                key={item.id}
                type="button"
                onMouseEnter={() => setHoveredId(item.id)}
                onClick={() => handleNav(item.target)}
                className="relative flex w-[76px] flex-col items-center justify-center gap-0.5 overflow-hidden rounded-full py-2 text-center transition-colors focus:outline-none lg:w-[86px]"
              >
                {isLit && (
                  <motion.span
                    layoutId="cinevo-spotlight-beam"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="pointer-events-none absolute inset-0"
                  >
                    <span className="mx-auto block h-[2.5px] w-7 rounded-full bg-[#FF7800] shadow-[0_0_10px_#FF6A00,0_0_22px_rgba(255,106,0,0.85)]" />
                    <span className="nav-spotlight-beam mx-auto block h-full w-full" />
                  </motion.span>
                )}

                <Icon
                  className={`relative z-10 h-4 w-4 transition-colors ${
                    isLit ? 'text-white' : 'text-zinc-400'
                  }`}
                />
                <span
                  className={`relative z-10 text-[10px] font-medium tracking-wide transition-colors ${
                    isLit ? 'text-white' : 'text-zinc-400'
                  }`}
                >
                  {item.label}
                </span>

                {item.target === 'bookings' && bookingCount > 0 && (
                  <span className="absolute right-2.5 top-1.5 z-20 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#FF6A00] px-1 font-mono text-[9px] font-bold text-[#0c0a09]">
                    {bookingCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Sign In / Profile Pill */}
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <div className="flex items-center gap-2 rounded-full border border-[#FF6A00]/25 bg-[#141417]/80 px-3 py-1.5 backdrop-blur-2xl">
              <button
                type="button"
                onClick={() => handleNav('bookings')}
                className="flex items-center gap-2 text-xs text-white/90 hover:text-[#FF7800] transition"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FF6A00] text-[11px] font-bold text-[#0c0a09]">
                  {user.name.slice(0, 1).toUpperCase()}
                </span>
                {user.name.split(' ')[0]}
              </button>
              <button
                type="button"
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
                className="text-zinc-400 hover:text-rose-300 transition"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleNav('auth')}
              className="inline-flex items-center gap-2 rounded-full border border-[#FF6A00]/35 bg-[#18181b]/80 px-4 py-2 text-xs font-medium text-white backdrop-blur-2xl transition hover:border-[#FF6A00] hover:bg-[#FF6A00]/15"
            >
              <User className="h-3.5 w-3.5 text-[#FF7800]" />
              Sign In
            </button>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label="Toggle menu"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#FF6A00]/30 bg-[#141417]/85 text-white backdrop-blur-xl md:hidden"
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="mx-auto mt-2 max-w-sm rounded-2xl border border-[#FF6A00]/30 bg-[#141417]/95 p-3 backdrop-blur-2xl shadow-glass md:hidden"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.target)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm transition ${
                    item.target === route
                      ? 'bg-[#FF6A00]/15 text-white font-medium'
                      : 'text-zinc-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className="h-4 w-4 text-[#FF7800]" />
                  <span>{item.label}</span>
                  {item.target === 'bookings' && bookingCount > 0 && (
                    <span className="ml-auto rounded-full bg-[#FF6A00] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0c0a09]">
                      {bookingCount}
                    </span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => handleNav('auth')}
              className="btn-primary mt-2 w-full"
            >
              {user ? `Signed in as ${user.name.split(' ')[0]}` : 'Sign In / Register'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
