import React, { useState } from 'react';
import { Calendar, MapPin, Ticket, Trash2, X } from 'lucide-react';
import { AppRoute, BookingRecord } from '../types/cinema';
import { formatCurrency, formatDateLabel } from '../utils/storage';
import { QRCodeSvg } from '../components/QRCodeSvg';

interface MyBookingsPageProps {
  bookings: BookingRecord[];
  onCancelBooking: (bookingId: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export const MyBookingsPage: React.FC<MyBookingsPageProps> = ({
  bookings,
  onCancelBooking,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all');
  const [activeTicket, setActiveTicket] = useState<BookingRecord | null>(null);

  const visible = bookings.filter((b) => filter === 'all' || b.status === filter);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.26em] text-gold-300">
            Local Storage Pass Vault
          </p>
          <h1 className="mt-2 font-display text-4xl font-bold text-white sm:text-5xl">
            My Bookings
          </h1>
        </div>

        <div className="flex gap-2">
          {(['all', 'confirmed', 'cancelled'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-full px-4 py-1.5 font-display text-xs font-semibold capitalize transition ${
                filter === tab
                  ? 'bg-gold-400 text-[#140e04]'
                  : 'border border-white/15 bg-white/5 text-white/80 hover:border-gold-400/40'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="glass-panel mt-10 rounded-3xl p-12 text-center">
          <Ticket className="mx-auto h-10 w-10 text-gold-300/60" />
          <h2 className="mt-4 font-display text-2xl font-bold text-white">
            No {filter === 'all' ? '' : filter} demo bookings yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#e7dac1]/70">
            Explore our 3D cinema auditorium and reserve your preferred leather recliners
            to see your digital tickets here.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('movies')}
            className="btn-primary mt-6"
          >
            Browse Movies
          </button>
        </div>
      ) : (
        <div className="mt-8 space-y-4">
          {visible.map((b) => (
            <article
              key={b.id}
              className="glass-card flex flex-col justify-between gap-5 rounded-2xl p-5 sm:flex-row sm:items-center sm:p-6"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-gold-300">
                    {b.reference}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase ${
                      b.status === 'confirmed'
                        ? 'bg-emerald-400/15 text-emerald-300 border border-emerald-400/35'
                        : 'bg-rose-400/15 text-rose-300 border border-rose-400/35'
                    }`}
                  >
                    {b.status}
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-[#e7dac1]/75">
                    {b.format}
                  </span>
                </div>

                <h2 className="mt-2 font-display text-2xl font-bold text-white">
                  {b.movieTitle}
                </h2>
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#e7dac1]/70">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-amberLux" />
                    {b.cinemaName}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-gold-300" />
                    {formatDateLabel(b.dateISO).full} · {b.time}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {b.seatIds.map((seat) => (
                    <span
                      key={seat}
                      className="rounded-md border border-gold-400/35 bg-gold-400/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-gold-300"
                    >
                      {seat}
                    </span>
                  ))}
                  <span className="ml-2 font-mono text-sm font-bold text-gold-300">
                    {formatCurrency(b.total)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTicket(b)}
                  className="btn-primary px-4 py-2 text-xs"
                >
                  View Pass
                </button>
                {b.status === 'confirmed' && (
                  <button
                    type="button"
                    onClick={() => onCancelBooking(b.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/35 bg-rose-500/10 px-4 py-2 font-display text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Digital Pass Modal */}
      {activeTicket && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#060506]/90 p-4 backdrop-blur-xl"
          onClick={() => setActiveTicket(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-3xl border border-gold-400/45 bg-[#0e0b0c] p-6 text-center shadow-glass"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs text-gold-300">
                {activeTicket.reference}
              </span>
              <button
                type="button"
                onClick={() => setActiveTicket(null)}
                aria-label="Close ticket modal"
                className="rounded-full p-1 text-white/70 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <h3 className="mt-3 font-display text-2xl font-bold text-white">
              {activeTicket.movieTitle}
            </h3>
            <p className="mt-1 text-xs text-[#e7dac1]/75">
              {activeTicket.cinemaName} · {formatDateLabel(activeTicket.dateISO).day}{' '}
              {formatDateLabel(activeTicket.dateISO).month} · {activeTicket.time}
            </p>
            <div className="mt-5 flex justify-center">
              <QRCodeSvg value={activeTicket.reference} size={148} />
            </div>
            <p className="mt-4 font-mono text-xs text-gold-300">
              Seats: {activeTicket.seatIds.join(', ')}
            </p>
            <p className="mt-1 text-[11px] text-gold-200/80">
              DEMO PASS · {formatCurrency(activeTicket.total)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
