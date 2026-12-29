import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal, Clock, Star } from 'lucide-react';
import { ALL_FORMATS, ALL_GENRES, MOVIES } from '../data/movies';
import { MovieFormat } from '../types/cinema';
import { MoviePoster } from '../components/MoviePoster';

interface MoviesPageProps {
  onSelectMovie: (movieId: string) => void;
  onQuickBook: (movieId: string) => void;
}

export const MoviesPage: React.FC<MoviesPageProps> = ({ onSelectMovie, onQuickBook }) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'now-playing' | 'coming-soon'>('all');
  const [genreFilter, setGenreFilter] = useState<string>('All');
  const [formatFilter, setFormatFilter] = useState<'All' | MovieFormat>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return MOVIES.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (genreFilter !== 'All' && !m.genres.includes(genreFilter)) return false;
      if (formatFilter !== 'All' && !m.formats.includes(formatFilter)) return false;
      if (
        q &&
        !m.title.toLowerCase().includes(q) &&
        !m.synopsis.toLowerCase().includes(q) &&
        !m.genres.some((g) => g.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });
  }, [search, statusFilter, genreFilter, formatFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-gold-300">
            Curated Lineup
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold text-white sm:text-5xl">
            Movies
          </h1>
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gold-300/70" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search titles or genres…"
            className="w-full rounded-full border border-white/15 bg-[#0e0b0c]/80 py-2.5 pl-11 pr-4 text-sm text-white placeholder-blue-200/45 backdrop-blur-md focus:border-gold-400/60 focus:outline-none"
          />
        </div>
      </div>

      {/* Filters bar */}
      <div className="glass-panel mt-7 space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'All Titles' },
                { id: 'now-playing', label: 'Now Playing' },
                { id: 'coming-soon', label: 'Coming Soon' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-full px-4 py-1.5 font-display text-xs font-semibold transition ${
                  statusFilter === tab.id
                    ? 'bg-gold-400 text-[#140e04]'
                    : 'border border-white/15 bg-white/5 text-white/80 hover:border-gold-400/40'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[#e7dac1]/70">
            <SlidersHorizontal className="h-3.5 w-3.5 text-gold-300" />
            <span>{filtered.length} titles found</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-widest text-[#d2c19f]/60">
            Genre:
          </span>
          {['All', ...ALL_GENRES].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGenreFilter(g)}
              className={`rounded-full px-3 py-1 text-xs transition ${
                genreFilter === g
                  ? 'border border-amberLux/70 bg-amberLux/20 text-gold-200'
                  : 'border border-white/10 bg-white/[0.03] text-[#e7dac1]/70 hover:text-white'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-widest text-[#d2c19f]/60">
            Format:
          </span>
          {(['All', ...ALL_FORMATS] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFormatFilter(f)}
              className={`rounded-full px-3 py-1 text-xs transition ${
                formatFilter === f
                  ? 'border border-gold-400/70 bg-gold-400/15 text-gold-300'
                  : 'border border-white/10 bg-white/[0.03] text-[#e7dac1]/70 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Movie grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel mt-10 rounded-2xl p-12 text-center">
          <p className="font-display text-xl font-semibold text-white">
            No films match those filters
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setStatusFilter('all');
              setGenreFilter('All');
              setFormatFilter('All');
            }}
            className="btn-primary mt-5"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filtered.map((movie, idx) => (
            <motion.article
              key={movie.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              className="glass-card group flex flex-col overflow-hidden rounded-2xl p-3"
            >
              <button
                type="button"
                onClick={() => onSelectMovie(movie.id)}
                className="relative overflow-hidden rounded-xl"
              >
                <MoviePoster
                  movie={movie}
                  compact
                  className="transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute left-2.5 top-2.5 rounded-full border border-white/20 bg-[#0e0b0c]/80 px-2.5 py-0.5 font-mono text-[10px] uppercase text-white backdrop-blur-md">
                  {movie.status === 'now-playing' ? 'Now Playing' : 'Soon'}
                </span>
              </button>

              <div className="mt-3.5 flex flex-1 flex-col px-1">
                <h2 className="font-display text-lg font-bold text-white">{movie.title}</h2>
                <div className="mt-1.5 flex items-center gap-3 font-mono text-[11px] text-[#e7dac1]/70">
                  <span className="inline-flex items-center gap-1 text-gold-300">
                    <Star className="h-3 w-3 fill-amber-300" />
                    {movie.score.toFixed(1)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {movie.durationMin}m
                  </span>
                  <span>{movie.rating}</span>
                </div>
                <p className="mt-2 text-xs text-[#e7dac1]/65">{movie.genres.join(' · ')}</p>

                <div className="mt-auto flex items-center gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectMovie(movie.id)}
                    className="btn-ghost flex-1 px-3 py-2 text-xs"
                  >
                    Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onQuickBook(movie.id)}
                    className="btn-primary flex-1 px-3 py-2 text-xs"
                  >
                    Book
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
};
