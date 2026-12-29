import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Minus, Plus, Tag, Sparkles } from 'lucide-react';
import { Cinema, Movie, SelectedConcession, Showtime } from '../types/cinema';
import { CONCESSIONS, PROMO_CODES } from '../data/cinemas';
import { SEAT_MAP_BY_ID, getSeatUnitPrice } from '../data/seats';
import { formatCurrency, formatDateLabel } from '../utils/storage';
import { MoviePoster } from '../components/MoviePoster';

interface SummaryPageProps {
  movie: Movie;
  cinema: Cinema;
  showtime: Showtime;
  selectedSeatIds: string[];
  concessions: SelectedConcession[];
  promoCode: string;
  onUpdateConcession: (id: string, delta: number) => void;
  onApplyPromo: (code: string) => void;
  onProceed: () => void;
  onBack: () => void;
}

export const SummaryPage: React.FC<SummaryPageProps> = ({
  movie,
  cinema,
  showtime,
  selectedSeatIds,
  concessions,
  promoCode,
  onUpdateConcession,
  onApplyPromo,
  onProceed,
  onBack,
}) => {
  const [promoInput, setPromoInput] = useState(promoCode);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);

  const seatItems = selectedSeatIds
    .map((id) => SEAT_MAP_BY_ID[id])
    .filter(Boolean)
    .map((seat) => ({
      seat,
      price: getSeatUnitPrice(movie.basePrice, showtime.priceMultiplier, seat),
    }));

  const ticketsTotal = seatItems.reduce((s, item) => s + item.price, 0);
  const snacksTotal = concessions.reduce((s, c) => {
    const item = CONCESSIONS.find((x) => x.id === c.id);
    return s + (item ? item.price * c.qty : 0);
  }, 0);
  const subtotal = ticketsTotal + snacksTotal;
  const activePromo = promoCode ? PROMO_CODES[promoCode.toUpperCase()] : undefined;
  const discount = activePromo ? subtotal * activePromo.discountRate : 0;
  const serviceFee = selectedSeatIds.length > 0 ? 2.5 : 0;
  const grandTotal = Math.max(0, subtotal - discount + serviceFee);

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = promoInput.trim().toUpperCase();
    if (!normalized) {
      onApplyPromo('');
      setPromoFeedback(null);
      return;
    }
    if (PROMO_CODES[normalized]) {
      onApplyPromo(normalized);
      setPromoFeedback(`Applied: ${PROMO_CODES[normalized].label}`);
    } else {
      setPromoFeedback('Invalid code. Try CINEVO20 or Cinevo10.');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6">
      <button
        type="button"
        onClick={onBack}
        className="mb-6 inline-flex items-center gap-2 text-sm text-[#e7dac1]/75 hover:text-gold-300 transition"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to 3D Seat Selection
      </button>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Booking recap + Concessions */}
        <div className="space-y-6 lg:col-span-7">
          <div className="glass-panel-strong rounded-3xl p-6">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-gold-300">
              Review Reservation
            </p>
            <div className="mt-4 flex gap-5">
              <div className="w-20 shrink-0 overflow-hidden rounded-xl border border-white/15 sm:w-24">
                <MoviePoster movie={movie} compact />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  {movie.title}
                </h1>
                <p className="mt-1 text-sm text-[#e7dac1]/80">
                  {cinema.name} · {cinema.hallName}
                </p>
                <p className="mt-1 font-mono text-xs text-gold-300">
                  {formatDateLabel(showtime.dateISO).full} · {showtime.time} ·{' '}
                  {showtime.format}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {seatItems.map(({ seat }) => (
                    <span
                      key={seat.id}
                      className="rounded-full border border-gold-400/45 bg-gold-400/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-gold-300"
                    >
                      {seat.id} · {seat.category}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Optional Concessions */}
          <div className="glass-panel rounded-3xl p-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amberLux" />
              <h2 className="font-display text-xl font-bold text-white">
                Add Lounge Concessions
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#e7dac1]/65">
              Optional — delivered directly to your recliner cup holder before trailers begin.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {CONCESSIONS.map((item) => {
                const qty = concessions.find((c) => c.id === item.id)?.qty ?? 0;
                return (
                  <div
                    key={item.id}
                    className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                      qty > 0
                        ? 'border-amberLux/55 bg-amberLux/10'
                        : 'border-white/10 bg-white/[0.03]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-semibold text-white">
                          {item.name}
                        </h3>
                        {item.tag && (
                          <span className="rounded-full bg-gold-400/15 px-2 py-0.5 font-mono text-[9px] uppercase text-gold-300">
                            {item.tag}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#e7dac1]/65">{item.description}</p>
                    </div>

                    <div className="mt-4 flex items-center justify-between">
                      <span className="font-mono text-sm font-semibold text-gold-200">
                        {formatCurrency(item.price)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateConcession(item.id, -1)}
                          disabled={qty === 0}
                          aria-label={`Decrease ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 text-white disabled:opacity-30 hover:border-gold-400"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-4 text-center font-mono text-xs">{qty}</span>
                        <button
                          type="button"
                          onClick={() => onUpdateConcession(item.id, 1)}
                          aria-label={`Increase ${item.name}`}
                          className="flex h-7 w-7 items-center justify-center rounded-full border border-gold-400/50 bg-gold-400/15 text-gold-300 hover:bg-gold-400 hover:text-[#140e04]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Price Breakdown + Promo */}
        <aside className="glass-panel-strong h-fit rounded-3xl p-6 lg:col-span-5">
          <h2 className="font-display text-xl font-bold text-white">Price Breakdown</h2>

          <div className="mt-4 space-y-2.5 border-b border-white/10 pb-4 text-sm">
            {seatItems.map(({ seat, price }) => (
              <div key={seat.id} className="flex justify-between text-[#e7dac1]/80">
                <span>
                  Seat {seat.id} <span className="text-xs opacity-65">({seat.category})</span>
                </span>
                <span className="font-mono">{formatCurrency(price)}</span>
              </div>
            ))}
            {concessions
              .filter((c) => c.qty > 0)
              .map((c) => {
                const item = CONCESSIONS.find((x) => x.id === c.id);
                if (!item) return null;
                return (
                  <div key={c.id} className="flex justify-between text-gold-200/90">
                    <span>
                      {c.qty}× {item.name}
                    </span>
                    <span className="font-mono">{formatCurrency(item.price * c.qty)}</span>
                  </div>
                );
              })}
          </div>

          {/* Promo code */}
          <form onSubmit={handlePromoSubmit} className="mt-4">
            <label className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#d2c19f]/65">
              <Tag className="h-3 w-3 text-gold-300" />
              Promo Code (Try CINEVO20)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value)}
                placeholder="CINEVO20"
                className="flex-1 rounded-xl border border-white/15 bg-[#0e0b0c] px-3.5 py-2 font-mono text-xs uppercase text-white placeholder-blue-200/35 focus:border-gold-400 focus:outline-none"
              />
              <button type="submit" className="btn-ghost rounded-xl px-4 py-2 text-xs">
                Apply
              </button>
            </div>
            {promoFeedback && (
              <p
                className={`mt-1.5 text-xs ${
                  promoFeedback.startsWith('Applied') ? 'text-emerald-300' : 'text-gold-300'
                }`}
              >
                {promoFeedback}
              </p>
            )}
          </form>

          <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm text-[#e7dac1]/80">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-mono">{formatCurrency(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-300">
                <span>Promo Discount ({promoCode})</span>
                <span className="font-mono">-{formatCurrency(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Demo Convenience Fee</span>
              <span className="font-mono">{formatCurrency(serviceFee)}</span>
            </div>
            <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
              <span className="font-display text-base font-bold text-white">Total Due</span>
              <span className="font-display text-3xl font-bold text-gold-300 neon-text-cyan">
                {formatCurrency(grandTotal)}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onProceed}
            disabled={selectedSeatIds.length === 0}
            className="btn-primary mt-6 w-full py-3.5"
          >
            Proceed to Demo Checkout
            <ArrowRight className="h-4 w-4" />
          </button>
        </aside>
      </div>
    </div>
  );
};
