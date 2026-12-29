import { Cinema, ConcessionItem, MovieFormat, Showtime } from '../types/cinema';
import { MOVIES } from './movies';

export const CINEMAS: Cinema[] = [
  {
    id: 'cinevo-flagship',
    name: 'Cinevo Flagship IMAX',
    city: 'Mumbai',
    district: 'Bandra Kurla Complex',
    address: 'Level 4, Meridian Atrium, BKC',
    distanceKm: 2.1,
    rating: 4.9,
    hallsCount: 9,
    maxScreenSize: '28m Curved Laser IMAX',
    formats: ['IMAX 3D', 'Dolby Atmos', '4DX', 'Laser 4K'],
    amenities: [
      'Heated Leather Recliners',
      '64-Channel Spatial Audio',
      'Live Trailer Previews',
      'Valet EV Charging',
      'VIP Lounge Bar',
    ],
    isFlagship: true,
    hallName: 'Hall 01 · Grand IMAX',
    occupiedSeed: 17,
  },
  {
    id: 'cinevo-atelier',
    name: 'Cinevo Atelier Palladium',
    city: 'Mumbai',
    district: 'Lower Parel',
    address: 'East Wing, Senapati Bapat Marg',
    distanceKm: 4.6,
    rating: 4.8,
    hallsCount: 6,
    maxScreenSize: '22m Dolby Vision Curved',
    formats: ['Dolby Atmos', 'Laser 4K', 'IMAX 3D'],
    amenities: [
      'Acoustic Baffle Ceiling',
      'Private Sky Suites',
      'Artisan Espresso Bar',
      'Smart Seat Climate',
    ],
    hallName: 'Hall 03 · Atmos Reserve',
    occupiedSeed: 31,
  },
  {
    id: 'cinevo-apex',
    name: 'Cinevo Kinetic Arena',
    city: 'Mumbai',
    district: 'Andheri West',
    address: '14 Link Plaza, Infiniti Way',
    distanceKm: 7.4,
    rating: 4.7,
    hallsCount: 12,
    maxScreenSize: '25m Motion 4DX Arena',
    formats: ['4DX', 'IMAX 3D', 'Dolby Atmos'],
    amenities: [
      'Motion Sync Recliners',
      'Express QR Entry',
      'Underground Parking',
    ],
    hallName: 'Hall 05 · Kinetic 4DX',
    occupiedSeed: 47,
  },
  {
    id: 'cinevo-pavilion',
    name: 'Cinevo Sky Pavilion',
    city: 'Mumbai',
    district: 'Juhu',
    address: '29 Horizon Promenade',
    distanceKm: 9.8,
    rating: 4.85,
    hallsCount: 5,
    maxScreenSize: '24m Dual-Laser Panorama',
    formats: ['Laser 4K', 'Dolby Atmos'],
    amenities: [
      'Panoramic Glass Lobby',
      'Acoustic Walls',
      'Chef Tasting Menu',
    ],
    hallName: 'Hall 02 · Laser Panorama',
    occupiedSeed: 63,
  },
];

export const CONCESSIONS: ConcessionItem[] = [
  {
    id: 'truffle-popcorn',
    name: 'Truffle Caramel Popcorn Tin',
    description: 'Heirloom gourmet popcorn paired with warm butter drizzle.',
    price: 290,
    tag: 'Signature',
  },
  {
    id: 'citrus-cooler',
    name: 'Craft Citrus Cooler',
    description: 'Chilled yuzu-mint sparkling cooler served over crushed ice.',
    price: 180,
    tag: 'Popular',
  },
  {
    id: 'duo-combo',
    name: 'Cinevo Couples Combo',
    description: '1 large popcorn, 2 coolers, and dark chocolate sea-salt bites.',
    price: 540,
    tag: 'Best Value',
  },
  {
    id: 'cold-brew',
    name: 'Nitro Cold Brew',
    description: 'Slow-steeped velvet cold brew for late-night screenings.',
    price: 240,
  },
];

export function getUpcomingDates(count = 7): string[] {
  const dates: string[] = [];
  const base = new Date();
  for (let i = 0; i < count; i += 1) {
    const dt = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    dates.push(`${yyyy}-${mm}-${dd}`);
  }
  return dates;
}

const TIME_TEMPLATES: { time: string; formatOffset: number; mult: number }[] = [
  { time: '11:30 AM', formatOffset: 0, mult: 0.9 },
  { time: '02:15 PM', formatOffset: 1, mult: 1.0 },
  { time: '05:00 PM', formatOffset: 0, mult: 1.1 },
  { time: '07:45 PM', formatOffset: 0, mult: 1.2 },
  { time: '09:30 PM', formatOffset: 2, mult: 1.15 },
  { time: '11:10 PM', formatOffset: 1, mult: 1.0 },
];

export function getShowtimesForSelection(
  movieId: string,
  cinemaId: string,
  dateISO: string
): Showtime[] {
  const movie = MOVIES.find((m) => m.id === movieId) ?? MOVIES[0];
  const cinema = CINEMAS.find((c) => c.id === cinemaId) ?? CINEMAS[0];
  const sharedFormats: MovieFormat[] = movie.formats.filter((f) => cinema.formats.includes(f));
  const formats: MovieFormat[] =
    sharedFormats.length > 0 ? sharedFormats : [cinema.formats[0]];

  const dayHash = dateISO
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), cinema.occupiedSeed);

  return TIME_TEMPLATES.map((tpl, idx) => {
    const fmt = formats[(idx + tpl.formatOffset) % formats.length];
    const fmtBoost =
      fmt === 'IMAX 3D' ? 1.15 : fmt === '4DX' ? 1.2 : fmt === 'Dolby Atmos' ? 1.08 : 1.0;
    const seatsLeft = 18 + ((dayHash + idx * 11) % 44);
    return {
      id: `${movie.id}__${cinema.id}__${dateISO}__${idx}`,
      movieId: movie.id,
      cinemaId: cinema.id,
      dateISO,
      time: tpl.time,
      format: fmt,
      hallName: cinema.hallName,
      priceMultiplier: Number((tpl.mult * fmtBoost).toFixed(2)),
      seatsLeft,
    };
  });
}

export const PROMO_CODES: Record<string, { discountRate: number; label: string }> = {
  CINEVO20: { discountRate: 0.2, label: '20% Cinevo Launch Offer' },
  CINEVO10: { discountRate: 0.1, label: '10% Member Savings' },
};
