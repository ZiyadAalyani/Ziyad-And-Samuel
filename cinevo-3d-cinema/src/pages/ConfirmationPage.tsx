import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, Printer, Ticket, Home, Download } from 'lucide-react';
import { AppRoute, BookingRecord } from '../types/cinema';
import { formatCurrency, formatDateLabel } from '../utils/storage';
import { QRCodeSvg } from '../components/QRCodeSvg';

interface ConfirmationPageProps {
  booking: BookingRecord;
  onNavigate: (route: AppRoute) => void;
}

export const ConfirmationPage: React.FC<ConfirmationPageProps> = ({
  booking,
  onNavigate,
}) => {
  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(booking, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${booking.reference}-ticket.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 pb-20 pt-28 sm:px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="text-center"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-400/15 shadow-[0_0_32px_rgba(16,185,129,0.4)]">
          <CheckCircle2 className="h-9 w-9 text-emerald-300" />
        </div>
        <p className="mt-4 font-mono text-xs uppercase tracking-[0.26em] text-gold-300">
          Demo Reservation Confirmed
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold text-white sm:text-5xl">
          Your Seats Are Locked In
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-[#e7dac1]/75">
          Saved locally to <span className="text-gold-300">My Bookings</span>. Present your
          digital pass below at the simulated cinema entrance.
        </p>
      </motion.div>

      {/* Futuristic Digital Boarding Pass */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.12 }}
        className="cinema-showcase-frame mt-10"
      >
        <div className="grid overflow-hidden rounded-[22px] bg-[#0e0b0c] md:grid-cols-12">
          <div className="p-6 sm:p-8 md:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs tracking-[0.25em] text-gold-300">
                Cinevo DIGITAL PASS
              </span>
              <span className="rounded-full border border-amberLux/40 bg-amberLux/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-gold-200">
                DEMO · {booking.reference}
              </span>
            </div>

            <h2 className="mt-4 font-display text-3xl font-bold text-white">
              {booking.movieTitle}
            </h2>
            <p className="mt-1 text-sm text-[#e7dac1]/80">
              {booking.cinemaName} · {booking.hallName}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4 border-y border-white/10 py-5 sm:grid-cols-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#d2c19f]/60">
                  Date
                </p>
                <p className="mt-1 font-display text-sm font-semibold text-white">
                  {formatDateLabel(booking.dateISO).day}{' '}
                  {formatDateLabel(booking.dateISO).month}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#d2c19f]/60">
                  Showtime
                </p>
                <p className="mt-1 font-display text-sm font-semibold text-white">
                  {booking.time}
                </p>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#d2c19f]/60">
                  Format
                </p>
                <p className="mt-1 font-display text-sm font-semibold text-gold-300">
                  {booking.format}
                </p>
              </div>
              <div className="col-span-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#d2c19f]/60">
                  Reserved Seats
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {booking.seatIds.map((id) => (
                    <span
                      key={id}
                      className="rounded-md border border-gold-400/45 bg-gold-400/15 px-2 py-0.5 font-mono text-xs font-bold text-gold-300"
                    >
                      {id}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#d2c19f]/60">
                  Demo Total
                </p>
                <p className="mt-1 font-display text-lg font-bold text-gold-300">
                  {formatCurrency(booking.total)}
                </p>
              </div>
            </div>

            <div className="mt-4 text-xs text-[#e7dac1]/70">
              Booked for <span className="text-white font-medium">{booking.customerName}</span>{' '}
              ({booking.customerEmail})
            </div>
          </div>

          <div className="flex flex-col items-center justify-center border-t border-dashed border-gold-400/25 bg-[#17110d]/70 p-6 md:col-span-4 md:border-l md:border-t-0">
            <QRCodeSvg value={booking.reference} size={136} />
            <p className="mt-4 font-mono text-sm font-bold tracking-[0.22em] text-gold-300">
              {booking.reference}
            </p>
            <p className="mt-1 text-center text-[10px] text-[#d2c19f]/60">
              Demo QR Code · Non-redeemable simulation pass
            </p>
          </div>
        </div>
      </motion.div>

      <div className="no-print mt-8 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={() => window.print()} className="btn-ghost">
          <Printer className="h-4 w-4" />
          Print Pass
        </button>
        <button type="button" onClick={handleDownloadJson} className="btn-ghost">
          <Download className="h-4 w-4" />
          Save Ticket JSON
        </button>
        <button type="button" onClick={() => onNavigate('bookings')} className="btn-primary">
          <Ticket className="h-4 w-4" />
          View My Bookings
        </button>
        <button type="button" onClick={() => onNavigate('home')} className="btn-ghost">
          <Home className="h-4 w-4" />
          Home
        </button>
      </div>
    </div>
  );
};
