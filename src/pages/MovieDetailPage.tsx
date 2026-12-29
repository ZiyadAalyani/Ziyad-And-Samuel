import React, { useState } from 'react';
import { ArrowLeft, Calendar, Clock, Play, Star, Ticket, Volume2, VolumeX, X } from 'lucide-react';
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
  const [muted, setMuted] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-8">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-[#FF7800] transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Movies
      </button>

      <div className="glass-panel-strong overflow-hidden rounded-3xl p-5 sm:p-10">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="relative overflow-hidden rounded-2xl border border-[#FF6A00]/25 shadow-glass">
              <MoviePoster movie={movie} />
              <button
                type="button"
                onClick={() => setTrailerOpen(true)}
                className="btn-primary absolute inset-x-4 bottom-4 py-2.5 text-[11px]"
              >
                <Play className="h-3.5 w-3.5" />
                Watch Clip
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-center md:col-span-8">
            <div className="flex flex-wrap items-center gap-2">
              {movie.formats.map((f) => (
                <span
                  key={f}
                  className="rounded-full border border-[#FF6A00]/35 bg-[#FF6A00]/10 px-3 py-1 font-mono text-[10px] text-[#ffd5b3]"
                >
                  {f}
                </span>
              ))}
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] text-white">
                {movie.rating}
              </span>
            </div>

            <h1 className="mt-4 font-display text-4xl font-normal text-white sm:text-6xl">
              {movie.title}
            </h1>
            <p className="mt-2 font-serif italic text-lg text-[#FF9233]">{movie.tagline}</p>

            <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-zinc-300">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#FF7800]">
                <Star className="h-4 w-4 fill-[#FF7800]" />
                {movie.score.toFixed(1)} / 10
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-[#FF7800]" />
                {movie.durationMin} minutes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#FF7800]" />
                {movie.releaseDate}
              </span>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-zinc-300 sm:text-base">
              {movie.synopsis}
            </p>

            <div className="mt-6 grid gap-4 border-y border-white/10 py-5 sm:grid-cols-2">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                  Director
                </p>
                <p className="mt-1 text-sm font-semibold text-white">{movie.director}</p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-zinc-400">
                  Starring
                </p>
                <p className="mt-1 text-sm text-zinc-200">{movie.cast.join(', ')}</p>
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
                Enter 3D Hall
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Brand-free native HTML5 video clip modal (zero YouTube branding!) */}
      {trailerOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur-xl"
          onClick={() => setTrailerOpen(false)}
        >
          <div
            className="w-full max-w-4xl overflow-hidden rounded-2xl border border-[#FF6A00]/40 bg-[#141417] shadow-glass"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <span className="font-mono text-xs text-[#FF7800]">
                {movie.title} · THEATRICAL CLIP
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 font-mono text-[10px] text-zinc-200 hover:border-[#FF6A00]"
                >
                  {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  {muted ? 'Unmute' : 'Mute'}
                </button>
                <button
                  type="button"
                  onClick={() => setTrailerOpen(false)}
                  className="rounded-full p-1 text-zinc-400 hover:bg-white/10 hover:text-white"
                  aria-label="Close clip"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <video
              src={movie.trailerMp4}
              autoPlay
              loop
              muted={muted}
              playsInline
              controls
              className="aspect-video w-full block bg-black"
            />
          </div>
        </div>
      )}
    </div>
  );
};
