import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  Grid,
  Layers,
  Lightbulb,
  LightbulbOff,
  Receipt,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CameraPreset,
  Cinema,
  LightingMode,
  Movie,
  RenderQuality,
  SeatCategory,
  SeatInfo,
  Showtime,
} from '../types/cinema';
import { SEAT_MAP_BY_ID, SEAT_SEGMENTS, getSeatUnitPrice } from '../data/seats';
import { formatCurrency, formatDateLabel } from '../utils/storage';
import { CanvasErrorBoundary, detectWebGLSupport } from '../components/CanvasErrorBoundary';
import { Seat2DMap } from '../components/Seat2DMap';

const LazyAuditoriumScene = lazy(() => import('../three/AuditoriumScene'));

interface SeatSelectionPageProps {
  movie: Movie;
  cinema: Cinema;
  showtime: Showtime;
  selectedSeatIds: string[];
  occupiedSeatIds: Set<string>;
  onToggleSeat: (seatId: string) => void;
  onClearSeats: () => void;
  onProceed: () => void;
  onBack: () => void;
  quality: RenderQuality;
  onChangeQuality: (q: RenderQuality) => void;
}

export const SeatSelectionPage: React.FC<SeatSelectionPageProps> = ({
  movie,
  cinema,
  showtime,
  selectedSeatIds,
  occupiedSeatIds,
  onToggleSeat,
  onClearSeats,
  onProceed,
  onBack,
  quality,
  onChangeQuality,
}) => {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('overview');
  // Single binary bulb toggle: 'on' (blank projector screen) <-> 'off' (clip plays!)
  const [lightingMode, setLightingMode] = useState<LightingMode>('on');
  const [muted, setMuted] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [scrollDriven, setScrollDriven] = useState(true);
  const [highlightSegment, setHighlightSegment] = useState<SeatCategory | 'All'>('All');
  const [hoveredSeat, setHoveredSeat] = useState<SeatInfo | null>(null);
  const [focusSeat, setFocusSeat] = useState<SeatInfo | null>(
    selectedSeatIds[0] ? SEAT_MAP_BY_ID[selectedSeatIds[0]] : SEAT_MAP_BY_ID['E-06']
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const webglOk = detectWebGLSupport();
  const use2D = viewMode === '2d' || quality === '2d' || !webglOk;

  useEffect(() => {
    if (!webglOk) setViewMode('2d');
  }, [webglOk]);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 1600);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Native non-passive wheel listener for silky 120 FPS scroll-to-POV
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || use2D) return;
    const onWheel = (e: WheelEvent) => {
      if (drawerOpen) return;
      e.preventDefault();
      e.stopPropagation();
      setScrollDriven(true);
      setScrollProgress((prev) => Math.max(0, Math.min(1, prev + e.deltaY * 0.0012)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [use2D, drawerOpen]);

  const jumpToPreset = (preset: CameraPreset) => {
    setScrollDriven(false);
    setCameraPreset(preset);
    if (preset === 'pov') {
      setScrollProgress(1);
    } else if (preset === 'overview') {
      setScrollProgress(0);
    } else if (preset === 'closeup') {
      setScrollProgress(0.68);
    } else {
      setScrollProgress(0.35);
    }
  };

  const handleSeatClick = (seat: SeatInfo) => {
    if (occupiedSeatIds.has(seat.id)) return;
    const alreadySelected = selectedSeatIds.includes(seat.id);
    onToggleSeat(seat.id);
    setFocusSeat(seat);
    const price = getSeatUnitPrice(movie.basePrice, showtime.priceMultiplier, seat);
    setToast(
      alreadySelected
        ? `Removed ${seat.id}`
        : `${seat.id} · ${seat.category} · ${formatCurrency(price)}`
    );
  };

  const selectedSeats = selectedSeatIds
    .map((id) => SEAT_MAP_BY_ID[id])
    .filter((s): s is SeatInfo => Boolean(s));

  const ticketsSubtotal = selectedSeats.reduce(
    (sum, s) => sum + getSeatUnitPrice(movie.basePrice, showtime.priceMultiplier, s),
    0
  );

  const isLightsOn = lightingMode === 'on';

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-[#111113] pt-[60px] sm:pt-16">
      <div ref={viewportRef} className="relative h-full w-full overflow-hidden">
        {use2D ? (
          <Seat2DMap
            selectedSeatIds={selectedSeatIds}
            occupiedSeatIds={occupiedSeatIds}
            onSeatClick={handleSeatClick}
            baseMoviePrice={movie.basePrice}
            priceMultiplier={showtime.priceMultiplier}
            highlightSegment={highlightSegment}
            onChangeSegment={setHighlightSegment}
          />
        ) : (
          <CanvasErrorBoundary
            fallback={
              <Seat2DMap
                selectedSeatIds={selectedSeatIds}
                occupiedSeatIds={occupiedSeatIds}
                onSeatClick={handleSeatClick}
                baseMoviePrice={movie.basePrice}
                priceMultiplier={showtime.priceMultiplier}
                highlightSegment={highlightSegment}
                onChangeSegment={setHighlightSegment}
              />
            }
          >
            <Suspense
              fallback={
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#141417]">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#FF6A00]/25 border-t-[#FF6A00]" />
                  <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-zinc-400">
                    Entering Auditorium
                  </p>
                </div>
              }
            >
              <LazyAuditoriumScene
                movie={movie}
                selectedSeatIds={selectedSeatIds}
                occupiedSeatIds={occupiedSeatIds}
                cameraPreset={cameraPreset}
                focusSeat={focusSeat}
                highlightSegment={highlightSegment}
                lightingMode={lightingMode}
                muted={muted}
                scrollProgress={scrollProgress}
                scrollDriven={scrollDriven}
                onSeatClick={handleSeatClick}
                onSeatHover={setHoveredSeat}
                hoveredSeatId={hoveredSeat?.id ?? null}
                quality={quality}
                onSwitchTo2D={() => setViewMode('2d')}
              />
            </Suspense>
          </CanvasErrorBoundary>
        )}

        {/* Top Floating Controls Bar (Mobile & Tablet Responsive) */}
        <div className="pointer-events-none absolute left-3 right-3 top-3 z-40 flex flex-wrap items-center justify-between gap-2 sm:left-6 sm:right-6 sm:top-4">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/15 bg-[#141417]/82 px-3 py-1.5 backdrop-blur-xl sm:px-3.5 sm:py-2">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to showtimes"
              className="text-zinc-300 hover:text-[#FF7800] transition"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="h-4 w-px bg-white/15" />
            <div className="leading-tight">
              <p className="font-display text-sm text-white sm:text-base">{movie.title}</p>
              <p className="hidden font-mono text-[9px] uppercase tracking-[0.14em] text-zinc-400 sm:block">
                {cinema.name} · {formatDateLabel(showtime.dateISO).day}{' '}
                {formatDateLabel(showtime.dateISO).month} · {showtime.time}
              </p>
            </div>
          </div>

          {/* Segment Filter Pills (Desktop/Tablet) */}
          <div className="pointer-events-auto hidden items-center gap-1 rounded-full border border-white/15 bg-[#141417]/82 p-1 backdrop-blur-xl lg:flex">
            <button
              type="button"
              onClick={() => setHighlightSegment('All')}
              className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                highlightSegment === 'All'
                  ? 'bg-[#FF6A00] text-[#0c0a09] font-semibold'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              All
            </button>
            {SEAT_SEGMENTS.map((seg) => (
              <button
                key={seg.id}
                type="button"
                onClick={() => setHighlightSegment(highlightSegment === seg.id ? 'All' : seg.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                  highlightSegment === seg.id
                    ? 'bg-[#FF6A00]/20 text-[#ffd5b3]'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: seg.leatherHex }} />
                {seg.shortLabel} ₹{seg.basePrice}+
              </button>
            ))}
          </div>

          {/* 3D / 2D Toggle */}
          <div className="pointer-events-auto flex items-center rounded-full border border-white/15 bg-[#141417]/82 p-1 backdrop-blur-xl">
            <button
              type="button"
              onClick={() => {
                if (quality === '2d') onChangeQuality('auto');
                setViewMode('3d');
              }}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                !use2D ? 'bg-[#FF6A00] text-[#0c0a09] font-semibold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Layers className="h-3 w-3" />
              3D
            </button>
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                use2D ? 'bg-[#FF6A00] text-[#0c0a09] font-semibold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Grid className="h-3 w-3" />
              2D
            </button>
          </div>
        </div>

        {/* Center Hover / Selection Toast */}
        <AnimatePresence>
          {!use2D && (toast || hoveredSeat) && (
            <motion.div
              key={toast ?? hoveredSeat?.id}
              initial={{ opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 28 }}
              className="pointer-events-none absolute left-1/2 top-16 z-40 -translate-x-1/2 rounded-full border border-[#FF6A00]/40 bg-[#141417]/90 px-4 py-1.5 backdrop-blur-xl sm:top-20"
            >
              {toast ? (
                <span className="font-mono text-[11px] text-[#ffd5b3] whitespace-nowrap">
                  {toast}
                </span>
              ) : hoveredSeat ? (
                <div className="flex items-center gap-2.5 font-mono text-[11px] whitespace-nowrap">
                  <span className="text-white font-semibold">{hoveredSeat.id}</span>
                  <span className="text-zinc-400">{hoveredSeat.category}</span>
                  {occupiedSeatIds.has(hoveredSeat.id) ? (
                    <span className="text-rose-300">Occupied</span>
                  ) : (
                    <span className="text-[#FF7800]">
                      {formatCurrency(
                        getSeatUnitPrice(movie.basePrice, showtime.priceMultiplier, hoveredSeat)
                      )}
                    </span>
                  )}
                </div>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Responsive Bottom Floating HUD Bar — SINGLE Bulb Button + Mute Button */}
        <div className="absolute bottom-3 left-1/2 z-40 flex w-[calc(100%-1.5rem)] max-w-4xl -translate-x-1/2 flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#FF6A00]/25 bg-[#141417]/88 px-2.5 py-2 backdrop-blur-2xl shadow-glass sm:bottom-5 sm:rounded-full sm:px-3.5">
          {/* Camera presets */}
          {!use2D && (
            <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
              {(
                [
                  { id: 'overview', label: 'Overview' },
                  { id: 'screen', label: '3/4' },
                  { id: 'closeup', label: 'Close-Up' },
                  { id: 'pov', label: 'Seat POV' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => jumpToPreset(p.id)}
                  className={`whitespace-nowrap rounded-full px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition ${
                    !scrollDriven && cameraPreset === p.id
                      ? 'bg-white text-[#111113] font-semibold'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {/* SINGLE Bulb Toggle (On = blank projector screen | Off = clip plays) + Mute Button */}
          {!use2D && (
            <div className="flex items-center gap-1.5 sm:border-l sm:border-white/15 sm:pl-2.5">
              <button
                type="button"
                onClick={() => setLightingMode((m) => (m === 'on' ? 'off' : 'on'))}
                aria-label={isLightsOn ? 'Turn lights off and play movie clip' : 'Turn lights on and blank screen'}
                title={isLightsOn ? 'Lights Off → Play Clip' : 'Lights On → Blank Screen'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                  isLightsOn
                    ? 'border-[#FF6A00] bg-[#FF6A00] text-[#0c0a09] shadow-[0_0_18px_rgba(255,106,0,0.45)]'
                    : 'border-white/20 bg-white/[0.06] text-zinc-300 hover:border-[#FF6A00] hover:text-white'
                }`}
              >
                {isLightsOn ? (
                  <Lightbulb className="h-4 w-4" />
                ) : (
                  <LightbulbOff className="h-4 w-4" />
                )}
              </button>

              {!isLightsOn && (
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute clip' : 'Mute clip'}
                  title={muted ? 'Unmute clip audio' : 'Mute clip audio'}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/[0.06] text-zinc-200 transition hover:border-[#FF6A00] hover:text-[#FF7800]"
                >
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4 text-[#FF7800]" />}
                </button>
              )}
            </div>
          )}

          {/* Live Total + Drawer + Continue */}
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-white hover:border-[#FF6A00] transition"
            >
              <Receipt className="h-3 w-3 text-[#FF7800]" />
              {selectedSeats.length} · {formatCurrency(ticketsSubtotal)}
            </button>
            <button
              type="button"
              disabled={selectedSeats.length === 0}
              onClick={onProceed}
              className="btn-primary px-4 py-1.5 text-[10px]"
            >
              Continue
              <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Spring Slide-Over Booking Summary Drawer */}
        <AnimatePresence>
          {drawerOpen && (
            <motion.aside
              initial={{ x: 360, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 360, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              className="absolute bottom-0 right-0 top-0 z-50 flex w-full max-w-xs flex-col justify-between border-l border-[#FF6A00]/25 bg-[#141417]/95 p-6 backdrop-blur-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h2 className="font-display text-2xl font-normal text-white">Your Seats</h2>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close summary drawer"
                    className="text-zinc-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                  <span>{selectedSeats.length} / 10 Selected</span>
                  {selectedSeats.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearSeats}
                      className="inline-flex items-center gap-1 hover:text-rose-300"
                    >
                      <Trash2 className="h-3 w-3" /> Clear
                    </button>
                  )}
                </div>

                {selectedSeats.length === 0 ? (
                  <p className="mt-5 text-xs text-zinc-500">
                    Click any seat in the auditorium to reserve it.
                  </p>
                ) : (
                  <ul className="mt-3 max-h-[50vh] divide-y divide-white/[0.08] overflow-y-auto">
                    {selectedSeats.map((seat) => (
                      <li key={seat.id} className="flex items-center justify-between py-3 text-xs">
                        <div>
                          <span className="font-mono font-semibold text-[#FF7800]">{seat.id}</span>
                          <span className="ml-2 text-zinc-400">{seat.category}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          {!use2D && (
                            <button
                              type="button"
                              onClick={() => {
                                setFocusSeat(seat);
                                setDrawerOpen(false);
                                jumpToPreset('pov');
                              }}
                              title="View from seat"
                              className="p-1 text-[#FF7800] hover:text-white"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <span className="font-mono text-white">
                            {formatCurrency(
                              getSeatUnitPrice(movie.basePrice, showtime.priceMultiplier, seat)
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleSeat(seat.id)}
                            className="p-1 text-zinc-500 hover:text-rose-300"
                            aria-label={`Remove ${seat.id}`}
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="border-t border-white/10 pt-5">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                    Subtotal
                  </span>
                  <span className="font-mono text-2xl font-semibold text-white">
                    {formatCurrency(ticketsSubtotal)}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={selectedSeats.length === 0}
                  onClick={onProceed}
                  className="btn-primary mt-4 w-full py-3"
                >
                  Continue to Summary
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
