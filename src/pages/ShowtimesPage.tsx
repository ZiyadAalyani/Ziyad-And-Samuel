import React, { useMemo } from 'react';
import { ArrowLeft, ArrowRight, Calendar, MapPin, Users } from 'lucide-react';
import { Cinema, Movie, Showtime } from '../types/cinema';
import { getShowtimesForSelection, getUpcomingDates } from '../data/cinemas';
import { SEAT_SEGMENTS } from '../data/seats';
import { formatCurrency, formatDateLabel } from '../utils/storage';
import { MoviePoster } from '../components/MoviePoster';

interface ShowtimesPageProps {
  movie: Movie;
  cinema: Cinema;
  selectedDateISO: string;
  selectedShowtimeId: string;
  onChangeDate: (dateISO: string) => void;
  onSelectShowtime: (showtime: Showtime) => void;
  onBack: () => void;
}

export const ShowtimesPage: React.FC<ShowtimesPageProps> = ({
  movie,
  cinema,
  selectedDateISO,
  selectedShowtimeId,
  onChangeDate,
  onSelectShowtime,
  onBack,
}) => {
  const dates = useMemo(() => getUpcomingDates(7), []);
  const showtimes = useMemo(
    () => getShowtimesForSelection(movie.id, cinema.id, selectedDateISO),
    [movie.id, cinema.id, selectedDateISO]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 text-sm text-[#e7dac1]/75 hover:text-gold-300 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Change Cinema
      </button>

      <div className="glass-panel-strong rounded-3xl p-6 sm:p-8">
        {/* Movie & Cinema header */}
        <div className="flex flex-col gap-6 border-b border-white/10 pb-6 sm:flex-row sm:items-center">
          <div className="w-24 shrink-0 overflow-hidden rounded-xl border border-white/15">
            <MoviePoster movie={movie} compact />
          </div>
          <div className="flex-1">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-gold-300">
              Step 2 of 4 · Select Date & Showtime
            </p>
            <h1 className="mt-1 font-display text-3xl font-bold text-white sm:text-4xl">
              {movie.title}
            </h1>
            <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-[#e7dac1]/75">
              <MapPin className="h-4 w-4 text-amberLux" />
              {cinema.name} · {cinema.hallName}
            </p>
          </div>
        </div>

        {/* 7-day date strip */}
        <div className="mt-7">
          <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-[#d2c19f]/70">
            <Calendar className="h-3.5 w-3.5 text-gold-300" />
            Choose Date
          </div>
          <div className="no-scrollbar mt-3 flex gap-3 overflow-x-auto pb-2">
            {dates.map((iso, idx) => {
              const label = formatDateLabel(iso);
              const active = iso === selectedDateISO;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => onChangeDate(iso)}
                  className={`flex min-w-[82px] flex-col items-center rounded-2xl border px-4 py-3 transition ${
                    active
                      ? 'border-gold-400 bg-gold-400/15 text-white shadow-[0_0_24px_rgba(0,229,255,0.28)]'
                      : 'border-white/10 bg-white/[0.04] text-[#e7dac1]/75 hover:border-gold-400/40'
                  }`}
                >
                  <span className="font-mono text-[10px] uppercase tracking-wider text-gold-300/80">
                    {idx === 0 ? 'Today' : label.weekday}
                  </span>
                  <span className="mt-1 font-display text-2xl font-bold">{label.day}</span>
                  <span className="text-[11px] opacity-75">{label.month}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Showtime grid */}
        <div className="mt-8">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#d2c19f]/70">
            Available Screenings · {formatDateLabel(selectedDateISO).full}
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {showtimes.map((st) => {
              const active = st.id === selectedShowtimeId;
              const estPrice = Math.round((SEAT_SEGMENTS[0].basePrice * st.priceMultiplier) / 10) * 10;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onSelectShowtime(st)}
                  className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition ${
                    active
                      ? 'border-gold-400 bg-gold-400/15 shadow-neon-blue'
                      : 'border-white/10 bg-white/[0.04] hover:border-gold-400/50 hover:bg-white/[0.07]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-2xl font-bold text-white">
                        {st.time}
                      </p>
                      <p className="mt-1 text-xs text-[#e7dac1]/70">{st.hallName}</p>
                    </div>
                    <span className="rounded-full border border-gold-400/35 bg-gold-400/10 px-2.5 py-0.5 font-mono text-[10px] text-gold-300">
                      {st.format}
                    </span>
                  </div>

                  <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-emerald-300">
                      <Users className="h-3.5 w-3.5" />
                      {st.seatsLeft} left
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-display text-sm font-semibold text-white group-hover:text-gold-300 transition">
                      From {formatCurrency(estPrice)}
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
