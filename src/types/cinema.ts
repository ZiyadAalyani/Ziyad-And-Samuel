export type AppRoute =
  | 'home'
  | 'movies'
  | 'movie-detail'
  | 'cinemas'
  | 'showtimes'
  | 'seats'
  | 'summary'
  | 'checkout'
  | 'confirmation'
  | 'bookings'
  | 'auth';

export type MovieFormat = 'IMAX 3D' | 'Dolby Atmos' | '4DX' | 'Laser 4K';

export type SeatCategory =
  | 'Front Classic'
  | 'Silver Executive'
  | 'Gold Premier'
  | 'Royal Sovereign';

export type SeatStatus = 'available' | 'occupied';

export type CameraPreset = 'overview' | 'pov' | 'closeup' | 'screen';

// Simplified single bulb toggle: 'on' = Lights On (blank woven projector screen), 'off' = Lights Off (real movie clip plays!)
export type LightingMode = 'on' | 'off';

export type RenderQuality = 'auto' | 'high' | 'eco' | '2d';

export interface SeatSegmentMeta {
  id: SeatCategory;
  shortLabel: string;
  rows: string[];
  basePrice: number;
  leatherHex: string;
  accentHex: string;
  badgeClass: string;
  description: string;
  perks: string[];
}

export interface Movie {
  id: string;
  title: string;
  tagline: string;
  synopsis: string;
  genres: string[];
  formats: MovieFormat[];
  durationMin: number;
  rating: string;
  score: number;
  releaseDate: string;
  status: 'now-playing' | 'coming-soon';
  director: string;
  cast: string[];
  accentColor: string;
  secondaryColor: string;
  screenTheme: 'nebula' | 'cyberpunk' | 'ocean' | 'solar' | 'noir' | 'aurora' | 'desert' | 'quantum';
  posterImage: string;
  sceneImage: string;
  trailerMp4: string;
  posterVariant: number;
  basePrice: number;
  featured?: boolean;
}

export interface Cinema {
  id: string;
  name: string;
  city: string;
  district: string;
  address: string;
  distanceKm: number;
  rating: number;
  hallsCount: number;
  maxScreenSize: string;
  formats: MovieFormat[];
  amenities: string[];
  isFlagship?: boolean;
  hallName: string;
  occupiedSeed: number;
}

export interface Showtime {
  id: string;
  movieId: string;
  cinemaId: string;
  dateISO: string;
  time: string;
  format: MovieFormat;
  hallName: string;
  priceMultiplier: number;
  seatsLeft: number;
}

export interface SeatInfo {
  id: string;
  row: string;
  rowIndex: number;
  number: number;
  colIndex: number;
  block: 'left' | 'center' | 'right';
  category: SeatCategory;
  segmentPrice: number;
  priceOffset: number;
  position: [number, number, number];
  rotationY: number;
}

export interface ConcessionItem {
  id: string;
  name: string;
  description: string;
  price: number;
  tag?: string;
}

export interface SelectedConcession {
  id: string;
  qty: number;
}

export interface BookingRecord {
  id: string;
  reference: string;
  createdAt: string;
  movieId: string;
  movieTitle: string;
  cinemaId: string;
  cinemaName: string;
  hallName: string;
  dateISO: string;
  time: string;
  format: MovieFormat;
  seatIds: string[];
  seatCategories: Record<string, SeatCategory>;
  concessions: SelectedConcession[];
  subtotal: number;
  discount: number;
  serviceFee: number;
  total: number;
  promoCode?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: 'card' | 'wallet' | 'upi';
  status: 'confirmed' | 'cancelled';
  isDemo: true;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  memberTier: 'Observer' | 'Luminary' | 'Sovereign Prime';
  createdAt: string;
  passwordHash: string;
}

export interface DraftBooking {
  movieId: string;
  cinemaId: string;
  dateISO: string;
  showtimeId: string;
  selectedSeatIds: string[];
  concessions: SelectedConcession[];
  promoCode: string;
}
