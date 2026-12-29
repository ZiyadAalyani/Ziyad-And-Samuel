import React, { useState } from 'react';
import { ArrowLeft, Calendar, Clock, Play, Star, Ticket, X } from 'lucide-react';
import { Movie } from '../types/cinema';
import { MoviePoster } from '../components/MoviePoster';

interface MovieDetailPageProps {
  movie: Movie;
  onBack: () => void;
  onBookMovie: (movieId: string) => void;
  onJumpToSeats: (movieId: string) => void;
}

export const MovieDetailPage: React.FC<MovieDetailPageProps> = ({
  movie,
  onBack,
  onBookMovie,
  onJumpToSeats,
}) => {
  const [trailerOpen, setTrailerOpen] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 text-sm text-champagne/80 hover:text-gold-200 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Movies
      </button>

      <div className="glass-panel-strong overflow-hidden rounded-3xl p-6 sm:p-10">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="relative overflow-hidden rounded-2xl border border-gold-400/25 shadow-glass">
              <MoviePoster movie={movie} />
              <button
                type="button"
                onClick={() => setTrailerOpen(true)}
                className="absolute inset-x-4 bottom-4 inline-flex items-center justify-center gap-2 rounded-full border border-gold-300/50 bg-[#0d0a0c]/85 py-2.5 font-display text-[11px] font-semibold uppercase tracking-wider text-gold-200 backdrop-blur-md transition hover:bg-gold-400 hover:text-[#140e04]"
              >
                <Play className="h-3.5 w-3.5" />
                Watch Screen Preview
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-center md:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              {movie.formats.map((f) => (
                <span
                  key={f}
                  className="rounded-full border border-gold-400/35 bg-gold-500/10 px-3 py-1 font-mono text-[11px] text-gold-200"
                >
                  {f}
                </span>
              ))}
              <span className="rounded-full border border-white/20 bg-white/5 px-3 py-1 font-mono text-[11px] text-ivory">
                {movie.rating}
              </span>
            </div>

            <h1 className="mt-4 font-display text-4xl font-bold tracking-wider text-ivory sm:text-5xl">
              {movie.title}
            </h1>
            <p className="mt-2 font-serif italic text-lg text-gold-200/90">{movie.tagline}</p>

            <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-champagne/85">
              <span className="inline-flex items-center gap-1.5 font-semibold text-gold-300">
                <Star className="h-4 w-4 fill-gold-300" />
                {movie.score.toFixed(1)} / 10
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-gold-300" />
                {movie.durationMin} minutes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-gold-300" />
                {movie.releaseDate}
              </span>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-ivory/80 sm:text-base">
              {movie.synopsis}
            </p>

            <div className="mt-6 grid gap-4 border-y border-gold-400/15 py-5 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-300/75">
                  Director
                </p>
                <p className="mt-1 font-display text-sm font-semibold text-ivory">
                  {movie.director}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-gold-300/75">
                  Starring
                </p>
                <p className="mt-1 text-sm text-ivory/90">{movie.cast.join(', ')}</p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onBookMovie(movie.id)}
                className="btn-primary px-7 py-3.5"
              >
                <Ticket className="h-4 w-4" />
                Choose Cinema & Showtime
              </button>
              <button
                type="button"
                onClick={() => onJumpToSeats(movie.id)}
                className="btn-ghost px-6 py-3.5"
              >
                Enter 3D Auditorium
              </button>
            </div>
          </div>
        </div>
      </div>

      {trailerOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl"
          onClick={() => setTrailerOpen(false)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-white/15 bg-[#090b10] shadow-glass"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <span className="font-mono text-xs text-[#7ce8e0]">
                {movie.title} · OFFICIAL TRAILER
              </span>
              <button
                type="button"
                onClick={() => setTrailerOpen(false)}
                className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                aria-label="Close trailer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${movie.trailerId}?autoplay=1&rel=0&modestbranding=1`}
              title={`${movie.title} Official Trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="aspect-video w-full block bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
};
