import React from 'react';
import { ArrowRight, MapPin, Check } from 'lucide-react';
import { CINEMAS } from '../data/cinemas';
import { Movie } from '../types/cinema';

interface CinemasPageProps {
  selectedMovie: Movie;
  selectedCinemaId: string;
  onSelectCinema: (cinemaId: string) => void;
}

export const CinemasPage: React.FC<CinemasPageProps> = ({
  selectedMovie,
  selectedCinemaId,
  onSelectCinema,
}) => {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-8">
      <div className="border-b border-white/[0.08] pb-7">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#c6a96b]">
          Step 1 of 4 · {selectedMovie.title}
        </p>
        <h1 className="mt-2 font-display text-4xl font-normal tracking-wide text-[#f4f1ea] sm:text-5xl">
          Select a Cinema
        </h1>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {CINEMAS.map((cinema) => {
          const isSelected = cinema.id === selectedCinemaId;
          return (
            <article
              key={cinema.id}
              className={`flex flex-col border p-7 transition-colors ${
                isSelected
                  ? 'border-[#c6a96b] bg-[#161411]'
                  : 'border-white/[0.09] bg-[#131210] hover:border-white/25'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="font-display text-2xl font-normal text-[#f4f1ea]">
                      {cinema.name}
                    </h2>
                    {isSelected && <Check className="h-4 w-4 text-[#c6a96b]" />}
                  </div>
                  <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs text-[#9e978b]">
                    <MapPin className="h-3.5 w-3.5 text-[#c6a96b]" />
                    {cinema.address} · {cinema.distanceKm} km
                  </p>
                </div>
                <span className="font-mono text-xs text-[#c6a96b]">
                  {cinema.rating.toFixed(1)}
                </span>
              </div>

              <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#cfc9be]">
                {cinema.maxScreenSize} · {cinema.hallsCount} Rooms
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {cinema.formats.map((f) => (
                  <span
                    key={f}
                    className="border border-white/15 px-2.5 py-0.5 font-mono text-[10px] text-[#b9b2a5]"
                  >
                    {f}
                  </span>
                ))}
              </div>

              <p className="mt-5 text-xs leading-relaxed text-[#8f897e]">
                {cinema.amenities.join(' · ')}
              </p>

              <div className="mt-auto pt-7">
                <button
                  type="button"
                  onClick={() => onSelectCinema(cinema.id)}
                  className={isSelected ? 'btn-primary w-full' : 'btn-ghost w-full'}
                >
                  Choose Date & Time
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
