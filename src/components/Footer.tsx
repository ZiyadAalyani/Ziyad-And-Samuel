import React from 'react';
import { AppRoute } from '../types/cinema';

interface FooterProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="no-print relative mt-20 border-t border-[#FF6A00]/20 bg-[#0d0d0f]/90 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[#FF6A00]/35 bg-[#FF6A00]/15">
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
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
              <span className="font-sans text-base font-semibold tracking-wide text-white">
                Cinevo
              </span>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-zinc-400">
              An interactive 3D cinema reservation platform letting filmgoers step inside
              the auditorium, watch trailers on the projector screen, compare sightlines,
              and book tickets smoothly in INR.
            </p>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-[#FF7800]">
              Demo Platform · Promo codes: CINEVO20 · CINEVO10
            </p>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-300">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li>
                <button type="button" onClick={() => onNavigate('movies')} className="hover:text-[#FF7800] transition">
                  Movies
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('cinemas')} className="hover:text-[#FF7800] transition">
                  Cinemas
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('seats')} className="hover:text-[#FF7800] transition">
                  3D Auditorium
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-300">
              Account
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-400">
              <li>
                <button type="button" onClick={() => onNavigate('bookings')} className="hover:text-[#FF7800] transition">
                  My Bookings
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('auth')} className="hover:text-[#FF7800] transition">
                  Sign In
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-white/[0.08] pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Cinevo. Simulated booking platform using local storage.</p>
          <p className="font-medium text-zinc-300">
            Created by <span className="text-[#FF7800]">Ziyad</span> and{' '}
            <span className="text-[#FF7800]">Samuel</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
