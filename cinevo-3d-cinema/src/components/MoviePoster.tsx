import React from 'react';
import { Movie } from '../types/cinema';

interface MoviePosterProps {
  movie: Movie;
  className?: string;
  compact?: boolean;
}

/**
 * Clean museum-grade movie poster with real widescreen cinema photography
 * and restrained editorial typography (no noisy inner borders or badges).
 */
export const MoviePoster: React.FC<MoviePosterProps> = ({
  movie,
  className = '',
  compact = false,
}) => {
  return (
    <div
      className={`relative aspect-[2/3] w-full overflow-hidden bg-[#141311] select-none ${className}`}
    >
      <img
        src={movie.sceneImage}
        alt={movie.title}
        loading="lazy"
        className="h-full w-full object-cover object-center"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(13,12,11,0.28) 0%, rgba(13,12,11,0.02) 45%, rgba(13,12,11,0.88) 88%, rgba(13,12,11,0.96) 100%)',
        }}
      />

      <div className="absolute inset-x-4 bottom-5 text-left">
        <p className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#c6a96b]">
          {movie.rating} · {movie.formats[0]}
        </p>
        <h3
          className={`mt-1 font-display font-normal tracking-wide text-[#f4f1ea] ${
            compact ? 'text-xl leading-tight' : 'text-2xl leading-tight'
          }`}
        >
          {movie.title}
        </h3>
      </div>
    </div>
  );
};
