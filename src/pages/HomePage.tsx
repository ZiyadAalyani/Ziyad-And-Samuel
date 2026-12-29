import React, { useCallback, useEffect, useRef, useState } from 'react';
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
 * Smooth blur-to-sharp left-to-right staggered cascade
 * matching the opening animation of the reference video.
 */
const cascadeCard = {
  hidden: { opacity: 0, y: 20, x: -10, scale: 0.94, filter: 'blur(8px)' },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    x: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      type: 'spring',
      stiffness: 290,
      damping: 26,
      delay: 0.36 + i * 0.085,
    },
  }),
};

const cardSpring = {
  hidden: { opacity: 0, y: 18, scale: 0.96, filter: 'blur(5px)' },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: { type: 'spring', stiffness: 320, damping: 28, delay: i * 0.06 },
  }),
};

const CountUp: React.FC<{ target: number; prefix?: string; suffix?: string; delay?: number }> = ({
  target,
  prefix = '',
  suffix = '',
  delay = 420,
}) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let raf = 0;
    const timeout = window.setTimeout(() => {
      const start = performance.now();
      const duration = 760;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        setValue(Math.round(target * eased));
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, delay);

    return () => {
      window.clearTimeout(timeout);
      cancelAnimationFrame(raf);
    };
  }, [target, delay]);

  return (
    <span className="tabular-nums">
      {prefix}
      {value}
      {suffix}
    </span>
  );
};

const MINI_BARS = [0.38, 0.56, 0.44, 0.72, 0.62, 1, 0.78];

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
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, []);

  return (
    <div
      ref={heroRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-screen overflow-hidden bg-[#111113]"
    >
      {/* Burnt-orange grid mesh + cursor-tracking Blaze Orange spotlight */}
      <div aria-hidden="true" className="cinevo-grid-bg pointer-events-none fixed inset-0 opacity-75" />
      <div aria-hidden="true" className="cursor-spotlight pointer-events-none fixed inset-0 z-[1]" />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-32 top-16 h-[420px] w-[420px] rounded-full bg-[#FF6A00]/[0.12] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -right-24 top-48 h-[460px] w-[460px] rounded-full bg-[#b43e00]/[0.1] blur-[130px]"
      />

      {/* WEBSITE INFO HERO — crisp blur-to-sharp reveal synced with top-left iris wave */}
      <section className="relative z-10 mx-auto flex min-h-[88vh] max-w-6xl flex-col items-center justify-center px-4 pb-14 pt-28 text-center sm:px-8 sm:pt-32">
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.94, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          transition={{ type: 'spring', stiffness: 320, damping: 28, delay: 0.22 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#FF6A00]/35 bg-[#FF6A00]/10 px-4 py-1.5 backdrop-blur-xl"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#FF7800]" />
          <span className="font-mono text-[10px] tracking-[0.08em] text-[#ffd5b3] sm:text-[11px]">
            Interactive 3D Cinema Ticketing Platform
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 22, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ type: 'spring', stiffness: 260, damping: 26, delay: 0.28 }}
          className="max-w-4xl font-display text-5xl font-normal leading-[1.03] tracking-tight text-white sm:text-7xl lg:text-[84px]"
        >
          Step inside the hall
          <br />
          <span className="italic text-[#FF7800]">before you book.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16, filter: 'blur(7px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ type: 'spring', stiffness: 280, damping: 28, delay: 0.36 }}
          className="mt-6 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base"
        >
          <strong className="font-semibold text-white">Cinevo</strong> is a modern cinema
          booking experience built for film lovers. Step into a silky-smooth 3D auditorium,
          dim the lights to watch the real movie clip on the projector screen, compare exact
          seat sightlines, and reserve tickets cleanly in INR.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14, scale: 0.96, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          transition={{ type: 'spring', stiffness: 300, damping: 26, delay: 0.42 }}
          className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row"
        >
          <button
            type="button"
            onClick={() => onNavigate('seats')}
            className="btn-primary w-full px-7 py-3.5 sm:w-auto"
          >
            Enter 3D Auditorium
            <ArrowRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate('movies')}
            className="btn-ghost w-full px-7 py-3.5 sm:w-auto"
          >
            Browse Movies
          </button>
        </motion.div>

        {/* Staggered blur-to-sharp dashboard cards with live count-up, rising bar chart & sweeping ring */}
        <div className="mt-14 grid w-full max-w-4xl grid-cols-2 gap-3 sm:mt-16 sm:grid-cols-4 sm:gap-4">
          <motion.div
            custom={0}
            initial="hidden"
            animate="show"
            variants={cascadeCard}
            whileHover={{ y: -4, transition: { type: 'spring', stiffness: 420, damping: 24 } }}
            className="glass-card flex flex-col justify-between rounded-2xl p-4 text-left"
          >
            <div className="flex items-center justify-between">
              <Box className="h-4 w-4 text-[#FF7800]" />
              <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500">
                Hall 01
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-semibold text-white">
              <CountUp target={84} delay={420} />
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">3D leather seats</p>
          </motion.div>

          <motion.div
            custom={1}
            initial="hidden"
            animate="show"
            variants={cascadeCard}
            whileHover={{ y: -4, transition: { type: 'spring', stiffness: 420, damping: 24 } }}
            className="glass-card flex flex-col justify-between rounded-2xl p-4 text-left"
          >
            <div className="flex items-center justify-between">
              <Eye className="h-4 w-4 text-[#FF7800]" />
              {/* Sweeping mini ring gauge matching reference donut animation */}
              <svg viewBox="0 0 28 28" className="h-6 w-6 -rotate-90" aria-hidden="true">
                <circle
                  cx="14"
                  cy="14"
                  r="10"
                  fill="none"
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="2.8"
                />
                <motion.circle
                  cx="14"
                  cy="14"
                  r="10"
                  fill="none"
                  stroke="#FF6A00"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray="1"
                  initial={{ strokeDashoffset: 1 }}
                  animate={{ strokeDashoffset: 0.14 }}
                  transition={{ duration: 0.9, delay: 0.56, ease: [0.22, 1, 0.36, 1] }}
                />
              </svg>
            </div>
            <p className="mt-2 text-sm font-semibold text-white">Seat POV</p>
            <p className="mt-0.5 text-xs text-zinc-400">Fluid scroll & orbit view</p>
          </motion.div>

          <motion.div
            custom={2}
            initial="hidden"
            animate="show"
            variants={cascadeCard}
            whileHover={{ y: -4, transition: { type: 'spring', stiffness: 420, damping: 24 } }}
            className="glass-card flex flex-col justify-between rounded-2xl p-4 text-left"
          >
            <div className="flex items-center justify-between">
              <Film className="h-4 w-4 text-[#FF7800]" />
              {/* Growing bar chart echoing reference Report Sales bars */}
              <div className="flex h-5 items-end gap-[2.5px]" aria-hidden="true">
                {MINI_BARS.map((h, i) => (
                  <motion.span
                    key={i}
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: h }}
                    transition={{
                      type: 'spring',
                      stiffness: 260,
                      damping: 22,
                      delay: 0.58 + i * 0.045,
                    }}
                    style={{ transformOrigin: 'bottom' }}
                    className={`h-full w-[3px] rounded-full ${
                      i === 5 ? 'bg-[#FF6A00]' : 'bg-white/25'
                    }`}
                  />
                ))}
              </div>
            </div>
            <p className="mt-3 font-mono text-2xl font-semibold text-white">
              <CountUp target={5} suffix=" Films" delay={520} />
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">Real projector clips</p>
          </motion.div>

          <motion.div
            custom={3}
            initial="hidden"
            animate="show"
            variants={cascadeCard}
            whileHover={{ y: -4, transition: { type: 'spring', stiffness: 420, damping: 24 } }}
            className="glass-card flex flex-col justify-between rounded-2xl p-4 text-left"
          >
            <div className="flex items-center justify-between">
              <ShieldCheck className="h-4 w-4 text-[#FF7800]" />
              <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-400">
                INR
              </span>
            </div>
            <p className="mt-3 font-mono text-2xl font-semibold text-white">
              <CountUp target={280} prefix="₹" suffix="+" delay={580} />
            </p>
            <p className="mt-0.5 text-xs text-zinc-400">Instant demo QR pass</p>
          </motion.div>
        </div>
      </section>

      {/* 5 REAL HOLLYWOOD MOVIES WITH OFFICIAL THEATRICAL POSTERS */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-8 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#FF6A00]/20 pb-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#FF7800]">
              Now Showing
            </p>
            <h2 className="mt-2 font-display text-4xl font-normal text-white sm:text-5xl">
              Featured Lineup
            </h2>
          </div>
          <button type="button" onClick={() => onNavigate('movies')} className="btn-ghost">
            View All Films
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:mt-10 sm:gap-5 md:grid-cols-3 lg:grid-cols-5">
          {MOVIES.map((movie, idx) => (
            <motion.article
              key={movie.id}
              custom={idx}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
              variants={cardSpring}
              whileHover={{ y: -5, transition: { type: 'spring', stiffness: 380, damping: 26 } }}
              className="glass-card group flex flex-col overflow-hidden rounded-2xl p-2"
            >
              <button
                type="button"
                onClick={() => onSelectMovie(movie.id)}
                className="overflow-hidden rounded-xl focus:outline-none"
              >
                <MoviePoster
                  movie={movie}
                  className="group-hover:scale-[1.04]"
                />
              </button>

              <div className="mt-3 flex flex-1 flex-col px-1 pb-1">
                <h3 className="font-display text-xl leading-tight text-white truncate">
                  {movie.title}
                </h3>
                <div className="mt-1 flex items-center justify-between text-[10px] font-mono text-zinc-400">
                  <span>{movie.durationMin}m · {movie.rating}</span>
                  <span className="text-[#FF7800]">★ {movie.score.toFixed(1)}</span>
                </div>

                <div className="mt-auto flex items-center gap-1.5 pt-3">
                  <button
                    type="button"
                    onClick={() => onQuickBook(movie.id)}
                    className="btn-primary flex-1 px-2.5 py-2 text-[10px] sm:text-[11px]"
                  >
                    Book
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectMovie(movie.id)}
                    className="btn-ghost flex-1 px-2 py-2 text-[10px] sm:text-[11px]"
                  >
                    Clip
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* SEATING TIERS (INR) */}
      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-8">
        <div className="glass-panel rounded-3xl p-5 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#FF7800]">
                Auditorium Tiers
              </p>
              <h2 className="mt-2 font-display text-3xl font-normal text-white sm:text-4xl">
                Transparent INR Pricing
              </h2>
            </div>
            <button type="button" onClick={() => onNavigate('seats')} className="btn-primary">
              Select in 3D
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {SEAT_SEGMENTS.map((seg, idx) => (
              <motion.button
                key={seg.id}
                type="button"
                custom={idx}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, amount: 0.15 }}
                variants={cardSpring}
                whileHover={{ y: -3, transition: { type: 'spring', stiffness: 400, damping: 26 } }}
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
                <p className="mt-5 font-mono text-lg font-semibold text-[#FF7800]">
                  ₹{seg.basePrice}
                </p>
              </motion.button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
