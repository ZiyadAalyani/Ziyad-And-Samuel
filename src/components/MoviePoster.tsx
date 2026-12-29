import React from 'react';
import { Movie } from '../types/cinema';

interface MoviePosterProps {
  movie: Movie;
  className?: string;
  compact?: boolean;
}

/**
 * Displays the authentic theatrical movie poster cleanly without artificial overlap text.
 */
export const MoviePoster: React.FC<MoviePosterProps> = ({
  movie,
  className = '',
}) => {
  return (
    <div className={`relative aspect-[2/3] w-full overflow-hidden bg-[#18181b] select-none ${className}`}>
      <img
        src={movie.posterImage}
        alt={`${movie.title} official poster`}
        loading="lazy"
        className="h-full w-full object-cover object-center transition-transform duration-500 ease-out"
      />
    </div>
  );
};
