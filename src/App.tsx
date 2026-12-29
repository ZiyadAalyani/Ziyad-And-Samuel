import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AppRoute,
  BookingRecord,
  DemoUser,
  DraftBooking,
  RenderQuality,
  Showtime,
} from './types/cinema';
import { MOVIES } from './data/movies';
import {
  CINEMAS,
  CONCESSIONS,
  PROMO_CODES,
  getShowtimesForSelection,
  getUpcomingDates,
} from './data/cinemas';
import { SEAT_MAP_BY_ID, getPreOccupiedSeatIds, getSeatUnitPrice } from './data/seats';
import {
  generateBookingReference,
  loadActiveUser,
  loadBookings,
  saveActiveUser,
  saveBookings,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { OpeningIntro } from './components/OpeningIntro';
import { HomePage } from './pages/HomePage';
import { MoviesPage } from './pages/MoviesPage';
import { MovieDetailPage } from './pages/MovieDetailPage';
import { CinemasPage } from './pages/CinemasPage';
import { ShowtimesPage } from './pages/ShowtimesPage';
import { SeatSelectionPage } from './pages/SeatSelectionPage';
import { SummaryPage } from './pages/SummaryPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { MyBookingsPage } from './pages/MyBookingsPage';
import { AuthPage } from './pages/AuthPage';

const INITIAL_DATE = getUpcomingDates(1)[0];

export const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [irisDone, setIrisDone] = useState<boolean>(false);
  const [route, setRoute] = useState<AppRoute>('home');
  const [quality, setQuality] = useState<RenderQuality>('auto');
  const [bookings, setBookings] = useState<BookingRecord[]>(() => loadBookings());
  const [user, setUser] = useState<DemoUser | null>(() => loadActiveUser());
  const [latestBooking, setLatestBooking] = useState<BookingRecord | null>(null);

  const initialShowtimes = getShowtimesForSelection(
    MOVIES[0].id,
    CINEMAS[0].id,
    INITIAL_DATE
  );

  const [draft, setDraft] = useState<DraftBooking>({
    movieId: MOVIES[0].id,
    cinemaId: CINEMAS[0].id,
    dateISO: INITIAL_DATE,
    showtimeId: initialShowtimes[2]?.id ?? initialShowtimes[0].id,
    selectedSeatIds: ['E-06', 'E-07'],
    concessions: [],
    promoCode: '',
  });

  // Persist bookings & user updates
  useEffect(() => {
    saveBookings(bookings);
  }, [bookings]);

  useEffect(() => {
    saveActiveUser(user);
  }, [user]);

  const activeMovie = useMemo(
    () => MOVIES.find((m) => m.id === draft.movieId) ?? MOVIES[0],
    [draft.movieId]
  );

  const activeCinema = useMemo(
    () => CINEMAS.find((c) => c.id === draft.cinemaId) ?? CINEMAS[0],
    [draft.cinemaId]
  );

  const activeShowtimes = useMemo(
    () => getShowtimesForSelection(activeMovie.id, activeCinema.id, draft.dateISO),
    [activeMovie.id, activeCinema.id, draft.dateISO]
  );

  const activeShowtime: Showtime = useMemo(
    () => activeShowtimes.find((s) => s.id === draft.showtimeId) ?? activeShowtimes[2] ?? activeShowtimes[0],
    [activeShowtimes, draft.showtimeId]
  );

  // Merge deterministic pre-occupied seats + user's confirmed localStorage bookings!
  const occupiedSeatIds = useMemo(() => {
    const set = getPreOccupiedSeatIds(activeShowtime.id);
    bookings.forEach((b) => {
      if (
        b.status === 'confirmed' &&
        b.movieId === activeMovie.id &&
        b.cinemaId === activeCinema.id &&
        b.dateISO === activeShowtime.dateISO &&
        b.time === activeShowtime.time
      ) {
        b.seatIds.forEach((id) => set.add(id));
      }
    });
    return set;
  }, [activeShowtime, bookings, activeMovie.id, activeCinema.id]);

  // Keep draft seats clean whenever showtime/occupancy changes
  useEffect(() => {
    setDraft((prev) => {
      const cleaned = prev.selectedSeatIds.filter((id) => !occupiedSeatIds.has(id));
      if (cleaned.length === prev.selectedSeatIds.length) return prev;
      return { ...prev, selectedSeatIds: cleaned };
    });
  }, [occupiedSeatIds]);

  const navigate = (nextRoute: AppRoute, sectionId?: string) => {
    setRoute(nextRoute);
    if (sectionId) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleToggleSeat = (seatId: string) => {
    if (occupiedSeatIds.has(seatId)) return;
    setDraft((prev) => {
      const exists = prev.selectedSeatIds.includes(seatId);
      if (exists) {
        return { ...prev, selectedSeatIds: prev.selectedSeatIds.filter((s) => s !== seatId) };
      }
      if (prev.selectedSeatIds.length >= 10) return prev;
      return { ...prev, selectedSeatIds: [...prev.selectedSeatIds, seatId] };
    });
  };

  const handleUpdateConcession = (id: string, delta: number) => {
    setDraft((prev) => {
      const existing = prev.concessions.find((c) => c.id === id);
      const nextQty = Math.max(0, Math.min(10, (existing?.qty ?? 0) + delta));
      const others = prev.concessions.filter((c) => c.id !== id);
      return {
        ...prev,
        concessions: nextQty > 0 ? [...others, { id, qty: nextQty }] : others,
      };
    });
  };

  const pricing = useMemo(() => {
    const tickets = draft.selectedSeatIds.reduce((sum, id) => {
      const seat = SEAT_MAP_BY_ID[id];
      return seat ? sum + getSeatUnitPrice(activeMovie.basePrice, activeShowtime.priceMultiplier, seat) : sum;
    }, 0);
    const snacks = draft.concessions.reduce((sum, c) => {
      const item = CONCESSIONS.find((x) => x.id === c.id);
      return sum + (item ? item.price * c.qty : 0);
    }, 0);
    const subtotal = tickets + snacks;
    const promo = draft.promoCode ? PROMO_CODES[draft.promoCode.toUpperCase()] : undefined;
    const discount = promo ? subtotal * promo.discountRate : 0;
    const serviceFee = draft.selectedSeatIds.length > 0 ? 45 : 0;
    return {
      subtotal,
      discount,
      serviceFee,
      total: Math.max(0, subtotal - discount + serviceFee),
    };
  }, [draft, activeMovie.basePrice, activeShowtime.priceMultiplier]);

  const handleCompleteBooking = (payload: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    paymentMethod: 'card' | 'wallet' | 'upi';
  }) => {
    const seatCategories = Object.fromEntries(
      draft.selectedSeatIds.map((id) => [id, SEAT_MAP_BY_ID[id]?.category ?? 'Front Classic'])
    );
    const record: BookingRecord = {
      id: `bk_${Date.now().toString(36)}`,
      reference: generateBookingReference(),
      createdAt: new Date().toISOString(),
      movieId: activeMovie.id,
      movieTitle: activeMovie.title,
      cinemaId: activeCinema.id,
      cinemaName: activeCinema.name,
      hallName: activeShowtime.hallName,
      dateISO: activeShowtime.dateISO,
      time: activeShowtime.time,
      format: activeShowtime.format,
      seatIds: [...draft.selectedSeatIds],
      seatCategories,
      concessions: [...draft.concessions],
      subtotal: pricing.subtotal,
      discount: pricing.discount,
      serviceFee: pricing.serviceFee,
      total: pricing.total,
      promoCode: draft.promoCode || undefined,
      customerName: payload.customerName,
      customerEmail: payload.customerEmail,
      customerPhone: payload.customerPhone,
      paymentMethod: payload.paymentMethod,
      status: 'confirmed',
      isDemo: true,
    };

    setBookings((prev) => [record, ...prev]);
    setLatestBooking(record);
    setDraft((prev) => ({
      ...prev,
      selectedSeatIds: [],
      concessions: [],
      promoCode: '',
    }));
    navigate('confirmation');
  };

  const confirmedCount = bookings.filter((b) => b.status === 'confirmed').length;

  return (
    <div className="relative min-h-screen bg-[#0d0d10] text-white">
      {showIntro && (
        <OpeningIntro
          onComplete={() => {
            setShowIntro(false);
            setIrisDone(true);
          }}
        />
      )}

      {/* Live site expands out via native CSS circular iris reveal from top-left logo origin */}
      <div
        className={`flex min-h-screen flex-col bg-[#111113] ${
          irisDone ? '' : 'cinevo-iris-active'
        }`}
      >
      <Navbar
        route={route}
        onNavigate={navigate}
        bookingCount={confirmedCount}
        user={user}
        onLogout={() => {
          setUser(null);
          navigate('home');
        }}
      />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          >
            {route === 'home' && (
              <HomePage
                onNavigate={navigate}
                onSelectMovie={(movieId) => {
                  setDraft((prev) => ({ ...prev, movieId }));
                  navigate('movie-detail');
                }}
                onQuickBook={(movieId) => {
                  setDraft((prev) => ({ ...prev, movieId }));
                  navigate('seats');
                }}
                quality={quality}
              />
            )}

            {route === 'movies' && (
              <MoviesPage
                onSelectMovie={(movieId) => {
                  setDraft((prev) => ({ ...prev, movieId }));
                  navigate('movie-detail');
                }}
                onQuickBook={(movieId) => {
                  setDraft((prev) => ({ ...prev, movieId }));
                  navigate('cinemas');
                }}
              />
            )}

            {route === 'movie-detail' && (
              <MovieDetailPage
                movie={activeMovie}
                onBack={() => navigate('movies')}
                onBookMovie={(movieId) => {
                  setDraft((prev) => ({ ...prev, movieId }));
                  navigate('cinemas');
                }}
                onJumpToSeats={(movieId) => {
                  setDraft((prev) => ({ ...prev, movieId }));
                  navigate('seats');
                }}
              />
            )}

            {route === 'cinemas' && (
              <CinemasPage
                selectedMovie={activeMovie}
                selectedCinemaId={activeCinema.id}
                onSelectCinema={(cinemaId) => {
                  setDraft((prev) => ({ ...prev, cinemaId }));
                  navigate('showtimes');
                }}
              />
            )}

            {route === 'showtimes' && (
              <ShowtimesPage
                movie={activeMovie}
                cinema={activeCinema}
                selectedDateISO={draft.dateISO}
                selectedShowtimeId={activeShowtime.id}
                onChangeDate={(dateISO) => setDraft((prev) => ({ ...prev, dateISO }))}
                onSelectShowtime={(st) => {
                  setDraft((prev) => ({ ...prev, showtimeId: st.id }));
                  navigate('seats');
                }}
                onBack={() => navigate('cinemas')}
              />
            )}

            {route === 'seats' && (
              <SeatSelectionPage
                movie={activeMovie}
                cinema={activeCinema}
                showtime={activeShowtime}
                selectedSeatIds={draft.selectedSeatIds}
                occupiedSeatIds={occupiedSeatIds}
                onToggleSeat={handleToggleSeat}
                onClearSeats={() => setDraft((prev) => ({ ...prev, selectedSeatIds: [] }))}
                onProceed={() => navigate('summary')}
                onBack={() => navigate('showtimes')}
                quality={quality}
                onChangeQuality={setQuality}
              />
            )}

            {route === 'summary' && (
              <SummaryPage
                movie={activeMovie}
                cinema={activeCinema}
                showtime={activeShowtime}
                selectedSeatIds={draft.selectedSeatIds}
                concessions={draft.concessions}
                promoCode={draft.promoCode}
                onUpdateConcession={handleUpdateConcession}
                onApplyPromo={(code) => setDraft((prev) => ({ ...prev, promoCode: code }))}
                onProceed={() => navigate('checkout')}
                onBack={() => navigate('seats')}
              />
            )}

            {route === 'checkout' && (
              <CheckoutPage
                total={pricing.total}
                seatCount={draft.selectedSeatIds.length}
                movieTitle={activeMovie.title}
                user={user}
                onComplete={handleCompleteBooking}
                onBack={() => navigate('summary')}
              />
            )}

            {route === 'confirmation' && latestBooking && (
              <ConfirmationPage booking={latestBooking} onNavigate={navigate} />
            )}

            {route === 'bookings' && (
              <MyBookingsPage
                bookings={bookings}
                onCancelBooking={(id) =>
                  setBookings((prev) =>
                    prev.map((b) => (b.id === id ? { ...b, status: 'cancelled' } : b))
                  )
                }
                onNavigate={navigate}
              />
            )}

            {route === 'auth' && (
              <AuthPage
                onAuthenticated={(authenticatedUser) => {
                  setUser(authenticatedUser);
                  navigate('home');
                }}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={navigate} />
      </div>
    </div>
  );
};

export default App;
