import React, { useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Box, Eye, Film, ShieldCheck, Sparkles } from 'lucide-react';
import { AppRoute, RenderQuality } from '../types/cinema';
import { MOVIES } from '../data/movies';
import { SEAT_SEGMENTS } from '../data/seats';
import { MoviePoster } from '../components/MoviePoster';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onSelectMovie: (movieId: string) => void;
  onQuickBook: (movieId: string) => void;
  quality: RenderQuality;
}

/**
 * Cinevo Blackbox-inspired frosted glass homepage featuring:
 * - Website-first hero (Cinevo platform intro instead of single-movie synopsis)
 * - Smooth 60fps cursor-tracking spotlight effect (CSS variables --mx/--my)
 * - Crisp grid mesh + translucent drifting ambient glass orbs
 * - 5 unique Hollywood films (zero repeating covers!)
 */
export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onSelectMovie,
  onQuickBook,
}) => {
  const heroRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
  }, []);

  return (
    <div
      ref={heroRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-screen overflow-hidden bg-[#050608]"
    >
      {/* Background glassmorphism orbs + fine Blackbox grid + cursor-tracking spotlight */}
      <div aria-hidden="true" className="cinevo-grid-bg pointer-events-none fixed inset-0 opacity-65" />
      <div aria-hidden="true" className="cursor-spotlight pointer-events-none fixed inset-0 z-[1]" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-32 top-16 h-[420px] w-[420px] rounded-full bg-teal-400/[0.09] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-24 top-48 h-[460px] w-[460px] rounded-full bg-slate-300/[0.07] blur-[130px]"
      />

      {/* WEBSITE INFO HERO (Blackbox AI aesthetic + Classic Instrument Serif) */}
      <section className="relative z-10 mx-auto flex min-h-[90vh] max-w-6xl flex-col items-center justify-center px-4 pb-16 pt-32 text-center sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-4 py-1.5 backdrop-blur-xl"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#7ce8e0]" />
          <span className="font-mono text-[11px] tracking-[0.08em] text-zinc-300">
            Interactive 3D Cinema Ticketing Platform
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.06 }}
          className="max-w-4xl font-display text-5xl font-normal leading-[1.03] tracking-tight text-white sm:text-7xl lg:text-[84px]"
        >
          Step inside the hall
          <br />
          <span className="italic text-[#9bf0ea]">before you book.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.14 }}
          className="mt-6 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base"
        >
          <strong className="font-medium text-white">Cinevo</strong> is a modern cinema
          booking experience built for film lovers. Explore an interactive 3D auditorium,
          watch official Hollywood trailers on the curved screen, test exact seat sightlines,
          and reserve tickets cleanly in INR.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.22 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
        >
          <button
            type="button"
            onClick={() => onNavigate('seats')}
            className="btn-primary px-7 py-3.5"
          >
            Enter 3D Auditorium
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('movies')}
            className="btn-ghost px-7 py-3.5"
          >
            Browse Hollywood Films
          </button>
        </motion.div>

        {/* Frosted glass platform feature bar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.3 }}
          className="mt-16 grid w-full max-w-4xl grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {[
            { icon: Box, title: '84 3D Seats', desc: 'Interactive leather recliners' },
            { icon: Eye, title: 'Seat POV', desc: 'Smooth scroll & orbit view' },
            { icon: Film, title: 'Live Trailers', desc: '5 Hollywood classics' },
            { icon: ShieldCheck, title: 'INR Checkout', desc: 'Instant demo QR pass' },
          ].map((feat) => (
            <div
              key={feat.title}
              className="glass-card rounded-2xl p-4 text-left"
            >
              <feat.icon className="h-4 w-4 text-[#7ce8e0]" />
              <p className="mt-3 text-sm font-medium text-white">{feat.title}</p>
              <p className="mt-0.5 text-xs text-zinc-400">{feat.desc}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* 5 UNIQUE HOLLYWOOD MOVIES (zero repeating cover images!) */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7ce8e0]">
              Now Showing · Official Trailers
            </p>
            <h2 className="mt-2 font-display text-4xl font-normal text-white sm:text-5xl">
              Featured Lineup
            </h2>
          </div>
          <button type="button" onClick={() => onNavigate('movies')} className="btn-ghost">
            View All 5 Films
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {MOVIES.map((movie, idx) => (
            <motion.article
              key={movie.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="glass-card group flex flex-col overflow-hidden rounded-2xl p-2.5"
            >
              <button
                type="button"
                onClick={() => onSelectMovie(movie.id)}
                className="overflow-hidden rounded-xl focus:outline-none"
              >
                <MoviePoster
                  movie={movie}
                  compact
                  className="transition-transform duration-700 group-hover:scale-105"
                />
              </button>

              <div className="mt-3 flex flex-1 flex-col px-1 pb-1">
                <div className="flex items-center justify-between text-[10px] font-mono text-zinc-400">
                  <span>{movie.durationMin} min</span>
                  <span className="text-[#7ce8e0]">★ {movie.score.toFixed(1)}</span>
                </div>
                <p className="mt-1 text-[11px] text-zinc-400 truncate">
                  {movie.director}
                </p>

                <div className="mt-auto flex items-center gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => onQuickBook(movie.id)}
                    className="btn-primary flex-1 px-3 py-2 text-[11px]"
                  >
                    Book
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectMovie(movie.id)}
                    className="btn-ghost flex-1 px-2 py-2 text-[11px]"
                  >
                    Trailer
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* SEATING TIERS OVERVIEW (INR) */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-8">
        <div className="glass-panel rounded-3xl p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#7ce8e0]">
                Auditorium Tiers
              </p>
              <h2 className="mt-2 font-display text-4xl font-normal text-white">
                Transparent INR Pricing
              </h2>
            </div>
            <button type="button" onClick={() => onNavigate('seats')} className="btn-primary">
              Select in 3D
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SEAT_SEGMENTS.map((seg) => (
              <button
                key={seg.id}
                type="button"
                onClick={() => onNavigate('seats')}
                className="glass-card rounded-2xl p-5 text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                    Rows {seg.rows.join('–')}
                  </span>
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: seg.leatherHex, boxShadow: `0 0 0 1px ${seg.accentHex}` }}
                  />
                </div>
                <h3 className="mt-3 font-display text-2xl text-white">{seg.id}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                  {seg.description}
                </p>
                <p className="mt-5 font-mono text-lg font-medium text-[#9bf0ea]">
                  ₹{seg.basePrice}
                </p>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
