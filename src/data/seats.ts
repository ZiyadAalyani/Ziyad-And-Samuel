import { SeatCategory, SeatInfo, SeatSegmentMeta } from '../types/cinema';

export const ROW_LABELS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;
export const SEATS_PER_ROW = 12;

export const SEAT_SEGMENTS: SeatSegmentMeta[] = [
  {
    id: 'Front Classic',
    shortLabel: 'Classic',
    rows: ['A', 'B'],
    basePrice: 280,
    leatherHex: '#6b3b25', // Deep cognac saddle leather (matches reference photo!)
    accentHex: '#4b92ff',
    badgeClass: 'border-[#c49b82]/40 bg-[#4b2321]/60 text-[#f1dfd3]',
    description: 'Closest rows wrapping into the curved IMAX field of view.',
    perks: ['Tufted Leather', 'Dual Cup Holders'],
  },
  {
    id: 'Silver Executive',
    shortLabel: 'Silver',
    rows: ['C', 'D'],
    basePrice: 420,
    leatherHex: '#7d462b', // Rich chestnut-cognac leather
    accentHex: '#8db4ff',
    badgeClass: 'border-[#cfd6e0]/45 bg-[#2a303a]/65 text-[#edf1f5]',
    description: 'Balanced mid-hall sightline with wide acoustic clarity.',
    perks: ['Power Recline', 'Extra Legroom', 'USB-C Port'],
  },
  {
    id: 'Gold Premier',
    shortLabel: 'Gold',
    rows: ['E', 'F'],
    basePrice: 650,
    leatherHex: '#925432', // Warm burnished saddle leather
    accentHex: '#ffa259',
    badgeClass: 'border-gold-400/60 bg-gold-500/20 text-gold-200',
    description: 'Director’s acoustic sweet spot with brass-trimmed headrests.',
    perks: ['Heated Recliner', 'Brass Trim', 'Priority Entry'],
  },
  {
    id: 'Royal Sovereign',
    shortLabel: 'Royal',
    rows: ['G'],
    basePrice: 990,
    leatherHex: '#6d312a', // Imperial warm espresso-crimson rear loungers
    accentHex: '#e6d7b7',
    badgeClass: 'border-gold-200/70 bg-[#521822]/75 text-gold-100',
    description: 'Elevated rear crown row with panoramic view & lounge service.',
    perks: ['Private Tray', 'Blanket Service', 'Complimentary Beverage'],
  },
];

export const SEGMENT_MAP: Record<SeatCategory, SeatSegmentMeta> = Object.fromEntries(
  SEAT_SEGMENTS.map((seg) => [seg.id, seg])
) as Record<SeatCategory, SeatSegmentMeta>;

export function getSegmentForRow(rowLabel: string): SeatSegmentMeta {
  return SEAT_SEGMENTS.find((seg) => seg.rows.includes(rowLabel)) ?? SEAT_SEGMENTS[0];
}

/**
 * Generates an 84-seat curved stadium auditorium layout:
 * Left wing (3 seats) | Aisle | Center prime block (6 seats) | Aisle | Right wing (3 seats)
 */
export const AUDITORIUM_SEATS: SeatInfo[] = (() => {
  const seats: SeatInfo[] = [];
  const totalRows = ROW_LABELS.length;

  const firstRowZ = -1.6;
  const rowPitch = 2.02;
  const firstRowY = 0.24;
  const stepRise = 0.56;
  const seatSpacing = 1.12;
  const aisleGap = 1.32;
  const screenFocusZ = -24.0;

  for (let r = 0; r < totalRows; r += 1) {
    const rowLabel = ROW_LABELS[r];
    const seg = getSegmentForRow(rowLabel);
    const baseZ = firstRowZ + r * rowPitch;
    const baseY = firstRowY + r * stepRise;

    for (let c = 0; c < SEATS_PER_ROW; c += 1) {
      let block: 'left' | 'center' | 'right' = 'center';
      let x = 0;

      if (c < 3) {
        block = 'left';
        x = -(3 * seatSpacing + aisleGap + (2 - c) * seatSpacing + 0.54);
      } else if (c < 9) {
        block = 'center';
        x = (c - 5.5) * seatSpacing;
      } else {
        block = 'right';
        x = 3 * seatSpacing + aisleGap + (c - 9) * seatSpacing + 0.54;
      }

      // Gentle stadium arc matching reference video & photo
      const curveOffset = Math.pow(Math.abs(x) / 8.0, 2) * -1.35;
      const z = baseZ + curveOffset;

      const dx = -x;
      const dz = screenFocusZ - z;
      const rotationY = Math.atan2(dx, dz) + Math.PI;

      const seatNumber = c + 1;
      const id = `${rowLabel}-${String(seatNumber).padStart(2, '0')}`;

      seats.push({
        id,
        row: rowLabel,
        rowIndex: r,
        number: seatNumber,
        colIndex: c,
        block,
        category: seg.id,
        segmentPrice: seg.basePrice,
        priceOffset: seg.basePrice - 280,
        position: [x, baseY, z],
        rotationY,
      });
    }
  }

  return seats;
})();

export const SEAT_MAP_BY_ID: Record<string, SeatInfo> = Object.fromEntries(
  AUDITORIUM_SEATS.map((s) => [s.id, s])
);

export function getPreOccupiedSeatIds(showtimeId: string): Set<string> {
  let seed = 0;
  for (let i = 0; i < showtimeId.length; i += 1) {
    seed = (seed * 31 + showtimeId.charCodeAt(i)) >>> 0;
  }

  const occupied = new Set<string>();
  const total = AUDITORIUM_SEATS.length;
  const targetCount = 14 + (seed % 8);

  let state = seed || 1337;
  const nextRand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };

  let guard = 0;
  while (occupied.size < targetCount && guard < 200) {
    guard += 1;
    const idx = Math.floor(nextRand() * total);
    const seat = AUDITORIUM_SEATS[idx];
    if (seat.row === 'E' && (seat.number === 6 || seat.number === 7)) continue;
    if (seat.row === 'G' && (seat.number === 6 || seat.number === 7)) continue;
    occupied.add(seat.id);
    if (occupied.size < targetCount && nextRand() > 0.45 && idx + 1 < total) {
      const neighbor = AUDITORIUM_SEATS[idx + 1];
      if (
        neighbor.row === seat.row &&
        neighbor.block === seat.block &&
        !(neighbor.row === 'E' && (neighbor.number === 6 || neighbor.number === 7)) &&
        !(neighbor.row === 'G' && (neighbor.number === 6 || neighbor.number === 7))
      ) {
        occupied.add(neighbor.id);
      }
    }
  }

  return occupied;
}

/** Computes final INR seat price rounded cleanly to nearest ₹10. */
export function getSeatUnitPrice(
  baseMoviePrice: number,
  priceMultiplier: number,
  seat: SeatInfo
): number {
  const formatDelta = baseMoviePrice > 18 ? 40 : 0;
  return Math.round(((seat.segmentPrice + formatDelta) * priceMultiplier) / 10) * 10;
}
