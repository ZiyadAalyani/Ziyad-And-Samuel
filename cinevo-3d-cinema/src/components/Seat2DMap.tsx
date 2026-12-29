import React from 'react';
import { SeatCategory, SeatInfo } from '../types/cinema';
import {
  AUDITORIUM_SEATS,
  ROW_LABELS,
  SEAT_SEGMENTS,
  getSeatUnitPrice,
  getSegmentForRow,
} from '../data/seats';
import { formatCurrency } from '../utils/storage';

interface Seat2DMapProps {
  selectedSeatIds: string[];
  occupiedSeatIds: Set<string>;
  onSeatClick: (seat: SeatInfo) => void;
  baseMoviePrice: number;
  priceMultiplier: number;
  highlightSegment?: SeatCategory | 'All';
  onChangeSegment?: (seg: SeatCategory | 'All') => void;
  showReferenceBanner?: boolean;
}

export const Seat2DMap: React.FC<Seat2DMapProps> = ({
  selectedSeatIds,
  occupiedSeatIds,
  onSeatClick,
  baseMoviePrice,
  priceMultiplier,
  highlightSegment = 'All',
  onChangeSegment,
}) => {
  const selectedSet = new Set(selectedSeatIds);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center overflow-auto bg-[#0f0e0d] p-5 sm:p-8">
      {onChangeSegment && (
        <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => onChangeSegment('All')}
            className={`px-3 py-1 font-mono text-[10px] uppercase tracking-wider border transition ${
              highlightSegment === 'All'
                ? 'border-[#f4f1ea] bg-[#f4f1ea] text-[#0f0e0d] font-medium'
                : 'border-white/15 text-[#9e978b] hover:border-white/35'
            }`}
          >
            All Tiers
          </button>
          {SEAT_SEGMENTS.map((seg) => (
            <button
              key={seg.id}
              type="button"
              onClick={() => onChangeSegment(highlightSegment === seg.id ? 'All' : seg.id)}
              className={`inline-flex items-center gap-1.5 border px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                highlightSegment === seg.id
                  ? 'border-[#c6a96b] bg-[#c6a96b]/15 text-[#f4f1ea]'
                  : 'border-white/15 text-[#9e978b] hover:border-white/35'
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: seg.leatherHex, boxShadow: `0 0 0 1px ${seg.accentHex}` }}
              />
              {seg.shortLabel} · ₹{seg.basePrice}+
            </button>
          ))}
        </div>
      )}

      {/* Curved screen line */}
      <div className="mb-8 w-full max-w-2xl text-center">
        <div className="mx-auto h-2 w-4/5 rounded-t-[100%] bg-gradient-to-b from-[#4f93ff]/80 to-transparent" />
        <p className="mt-2 font-mono text-[10px] tracking-[0.35em] text-[#9e978b]">
          CURVED SCREEN
        </p>
      </div>

      {/* Seat grid */}
      <div className="w-full max-w-3xl overflow-x-auto pb-2">
        <div className="mx-auto min-w-[560px] space-y-2.5">
          {ROW_LABELS.map((rowLabel) => {
            const rowSeats = AUDITORIUM_SEATS.filter((s) => s.row === rowLabel);
            const seg = getSegmentForRow(rowLabel);
            const isRowFirst = seg.rows[0] === rowLabel;
            const left = rowSeats.filter((s) => s.block === 'left');
            const center = rowSeats.filter((s) => s.block === 'center');
            const right = rowSeats.filter((s) => s.block === 'right');
            const dimmed = highlightSegment !== 'All' && highlightSegment !== seg.id;

            const renderSeat = (seat: SeatInfo) => {
              const occupied = occupiedSeatIds.has(seat.id);
              const selected = selectedSet.has(seat.id);
              const unitPrice = getSeatUnitPrice(baseMoviePrice, priceMultiplier, seat);

              let bg = seg.leatherHex;
              let borderColor = 'rgba(255,255,255,0.18)';
              let textClass = 'text-[#f4f1ea]';

              if (occupied) {
                bg = '#1c1919';
                borderColor = 'rgba(255,255,255,0.06)';
                textClass = 'text-white/20 cursor-not-allowed';
              } else if (selected) {
                bg = '#f5be41';
                borderColor = '#fff7e0';
                textClass = 'text-[#0f0e0d] font-semibold scale-105';
              } else if (dimmed) {
                bg = '#181615';
                borderColor = 'rgba(255,255,255,0.06)';
                textClass = 'text-white/20';
              }

              return (
                <button
                  key={seat.id}
                  type="button"
                  disabled={occupied}
                  onClick={() => onSeatClick(seat)}
                  title={`${seat.id} · ${seat.category} · ${
                    occupied ? 'Occupied' : formatCurrency(unitPrice)
                  }`}
                  style={{ backgroundColor: bg, borderColor }}
                  className={`flex h-8 w-8 items-center justify-center rounded-t-md rounded-b-sm border text-[10px] font-mono transition-all duration-150 sm:h-9 sm:w-9 ${textClass} ${
                    !occupied && !selected ? 'hover:brightness-125' : ''
                  }`}
                >
                  {String(seat.number).padStart(2, '0')}
                </button>
              );
            };

            return (
              <div key={rowLabel} className="space-y-1.5">
                {isRowFirst && (
                  <div className="flex items-center justify-center gap-3 pt-2">
                    <span className="h-px flex-1 max-w-[110px] bg-white/10" />
                    <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#9e978b]">
                      {seg.id} · Rows {seg.rows.join('–')} · ₹{seg.basePrice}+
                    </span>
                    <span className="h-px flex-1 max-w-[110px] bg-white/10" />
                  </div>
                )}
                <div className="flex items-center justify-center gap-3 sm:gap-5">
                  <span className="w-5 text-center font-mono text-xs text-[#7e786e]">
                    {rowLabel}
                  </span>
                  <div className="flex items-center gap-1.5">{left.map(renderSeat)}</div>
                  <div className="w-3 sm:w-5" />
                  <div className="flex items-center gap-1.5">{center.map(renderSeat)}</div>
                  <div className="w-3 sm:w-5" />
                  <div className="flex items-center gap-1.5">{right.map(renderSeat)}</div>
                  <span className="hidden w-16 text-left font-mono text-[9px] uppercase tracking-wider text-[#7e786e] sm:inline">
                    {seg.shortLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Minimal legend */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-5 border-t border-white/[0.08] pt-5 text-[11px] text-[#9e978b]">
        {SEAT_SEGMENTS.map((seg) => (
          <span key={seg.id} className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-sm" style={{ backgroundColor: seg.leatherHex }} />
            {seg.shortLabel} (₹{seg.basePrice}+)
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-[#f5be41]" />
          Selected
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm bg-[#1c1919] border border-white/10" />
          Occupied
        </span>
      </div>
    </div>
  );
};
