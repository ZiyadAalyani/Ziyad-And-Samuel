import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  Grid,
  Layers,
  Receipt,
  Trash2,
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
  const [lightingMode, setLightingMode] = useState<LightingMode>('dim');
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
    const t = window.setTimeout(() => setToast(null), 1700);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Keep trailer visible in 'dim'/'on'; turn lights AND screen BLANK when scrolled fully to Lights Off!
  useEffect(() => {
    if (!scrollDriven) return;
    if (scrollProgress >= 0.3 && scrollProgress < 0.82) {
      setLightingMode('on');
    } else if (scrollProgress < 0.3) {
      setLightingMode('dim');
    }
  }, [scrollProgress, scrollDriven]);

  // Native non-passive wheel listener so preventDefault() works with zero console warnings!
  useEffect(() => {
    const el = viewportRef.current;
    if (!el || use2D) return;
    const onWheel = (e: WheelEvent) => {
      if (drawerOpen) return;
      e.preventDefault();
      e.stopPropagation();
      setScrollDriven(true);
      setScrollProgress((prev) => Math.max(0, Math.min(1, prev + e.deltaY * 0.0011)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [use2D, drawerOpen]);

  const jumpToPreset = (preset: CameraPreset) => {
    setScrollDriven(false);
    setCameraPreset(preset);
    if (preset === 'pov') {
      setScrollProgress(1);
      setLightingMode('on'); // Keep real trailer visible in Seat POV! User can tap Lights Off for blank screen.
    } else if (preset === 'overview') {
      setScrollProgress(0);
    } else if (preset === 'closeup') {
      setScrollProgress(0.68);
      setLightingMode('on');
    } else {
      setScrollProgress(0.35);
      setLightingMode('on');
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

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#0a0909] pt-16">
      {/* FULL-BLEED CINEMA AUDITORIUM VIEWPORT — Matches the full-frame immersion of the video! */}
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
                <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#141110]">
                  <div className="h-8 w-8 animate-spin rounded-full border border-white/20 border-t-[#f5be41]" />
                  <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-[#9e978b]">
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

        {/* Whisper-Minimal Floating Top Bar (back + movie + segment pills + 3D/2D) */}
        <div className="pointer-events-none absolute left-4 right-4 top-4 z-40 flex flex-wrap items-center justify-between gap-2 sm:left-6 sm:right-6">
          <div className="pointer-events-auto flex items-center gap-2.5 bg-[#0c0b0a]/75 px-3 py-2 backdrop-blur-md border border-white/10">
            <button
              type="button"
              onClick={onBack}
              aria-label="Back to showtimes"
              className="text-[#d6d0c5] hover:text-white transition"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="h-4 w-px bg-white/15" />
            <div className="leading-tight">
              <p className="font-display text-base text-[#f4f1ea]">{movie.title}</p>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#9e978b]">
                {cinema.name} · {formatDateLabel(showtime.dateISO).day}{' '}
                {formatDateLabel(showtime.dateISO).month} · {showtime.time}
              </p>
            </div>
          </div>

          {/* Segment Filter Pills */}
          <div className="pointer-events-auto hidden items-center gap-1 bg-[#0c0b0a]/75 p-1 backdrop-blur-md border border-white/10 lg:flex">
            <button
              type="button"
              onClick={() => setHighlightSegment('All')}
              className={`px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                highlightSegment === 'All'
                  ? 'bg-[#f4f1ea] text-[#0f0e0d] font-medium'
                  : 'text-[#9e978b] hover:text-[#f4f1ea]'
              }`}
            >
              All
            </button>
            {SEAT_SEGMENTS.map((seg) => (
              <button
                key={seg.id}
                type="button"
                onClick={() => setHighlightSegment(highlightSegment === seg.id ? 'All' : seg.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                  highlightSegment === seg.id
                    ? 'bg-[#ffbf24]/20 text-[#ffda7a]'
                    : 'text-[#9e978b] hover:text-[#f4f1ea]'
                }`}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: seg.leatherHex }} />
                {seg.shortLabel} ₹{seg.basePrice}+
              </button>
            ))}
          </div>

          {/* 3D / 2D Toggle */}
          <div className="pointer-events-auto flex items-center bg-[#0c0b0a]/75 p-1 backdrop-blur-md border border-white/10">
            <button
              type="button"
              onClick={() => {
                if (quality === '2d') onChangeQuality('auto');
                setViewMode('3d');
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                !use2D ? 'bg-[#f4f1ea] text-[#0f0e0d] font-medium' : 'text-[#9e978b] hover:text-white'
              }`}
            >
              <Layers className="h-3 w-3" />
              3D
            </button>
            <button
              type="button"
              onClick={() => setViewMode('2d')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition ${
                use2D ? 'bg-[#f4f1ea] text-[#0f0e0d] font-medium' : 'text-[#9e978b] hover:text-white'
              }`}
            >
              <Grid className="h-3 w-3" />
              2D
            </button>
          </div>
        </div>

        {/* Clean Center Hover / Selection Toast */}
        <AnimatePresence>
          {!use2D && (toast || hoveredSeat) && (
            <motion.div
              key={toast ?? hoveredSeat?.id}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.14 }}
              className="pointer-events-none absolute left-1/2 top-20 -translate-x-1/2 border border-white/15 bg-[#0c0b0a]/85 px-4 py-1.5 backdrop-blur-md"
            >
              {toast ? (
                <span className="font-mono text-[11px] text-[#ffcf56] whitespace-nowrap">
                  {toast}
                </span>
              ) : hoveredSeat ? (
                <div className="flex items-center gap-3 font-mono text-[11px] whitespace-nowrap">
                  <span className="text-[#f4f1ea]">{hoveredSeat.id}</span>
                  <span className="text-[#9e978b]">{hoveredSeat.category}</span>
                  {occupiedSeatIds.has(hoveredSeat.id) ? (
                    <span className="text-rose-300">Occupied</span>
                  ) : (
                    <span className="text-[#ffcf56]">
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

        {/* Minimal Video-Inspired Floating Bottom-Center Glass HUD Bar */}
        <div className="absolute bottom-5 left-1/2 z-40 flex w-[calc(100%-2rem)] max-w-4xl -translate-x-1/2 flex-wrap items-center justify-between gap-2 border border-white/15 bg-[#0c0b0a]/80 px-2.5 py-2 backdrop-blur-xl sm:px-3.5">
          {/* Camera presets */}
          {!use2D && (
            <div className="flex items-center gap-1">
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
                  className={`px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition ${
                    !scrollDriven && cameraPreset === p.id
                      ? 'bg-[#f4f1ea] text-[#0f0e0d] font-medium'
                      : 'text-[#b5aea2] hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {/* 3-State Lighting Control matching the video's Dim / Lights On / Movie beats! */}
          {!use2D && (
            <div className="flex items-center gap-1 border-l border-white/15 pl-2">
              {(
                [
                  { id: 'dim', label: 'Dim' },
                  { id: 'on', label: 'Lights On' },
                  { id: 'movie', label: 'Lights Off' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setScrollDriven(false);
                    setLightingMode(m.id);
                  }}
                  className={`px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-wider transition ${
                    lightingMode === m.id
                      ? 'bg-[#ffbf24] text-[#0f0e0d] font-semibold'
                      : 'text-[#9e978b] hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}

          {/* Live Total + Summary Drawer Trigger + Continue */}
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-[#f4f1ea] hover:border-[#ffbf24] transition"
            >
              <Receipt className="h-3 w-3 text-[#ffbf24]" />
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

        {/* Slide-Over Booking Summary Drawer */}
        <AnimatePresence>
          {drawerOpen && (
            <motion.aside
              initial={{ x: 360, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 360, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="absolute bottom-0 right-0 top-0 z-50 flex w-full max-w-xs flex-col justify-between border-l border-white/15 bg-[#0e0d0c]/95 p-6 backdrop-blur-2xl"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                  <h2 className="font-display text-2xl font-normal text-[#f4f1ea]">
                    Your Seats
                  </h2>
                  <button
                    type="button"
                    onClick={() => setDrawerOpen(false)}
                    aria-label="Close summary drawer"
                    className="text-[#9e978b] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-[#9e978b]">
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
                  <p className="mt-5 text-xs text-[#8d877d]">
                    Click any recliner in the auditorium to reserve it.
                  </p>
                ) : (
                  <ul className="mt-3 max-h-[50vh] divide-y divide-white/[0.08] overflow-y-auto">
                    {selectedSeats.map((seat) => (
                      <li key={seat.id} className="flex items-center justify-between py-3 text-xs">
                        <div>
                          <span className="font-mono font-medium text-[#ffcf56]">{seat.id}</span>
                          <span className="ml-2 text-[#9e978b]">{seat.category}</span>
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
                              className="p-1 text-[#c6a96b] hover:text-white"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                          )}
                          <span className="font-mono text-[#f4f1ea]">
                            {formatCurrency(
                              getSeatUnitPrice(movie.basePrice, showtime.priceMultiplier, seat)
                            )}
                          </span>
                          <button
                            type="button"
                            onClick={() => onToggleSeat(seat.id)}
                            className="p-1 text-[#7e786e] hover:text-rose-300"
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
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#9e978b]">
                    Subtotal
                  </span>
                  <span className="font-mono text-2xl text-[#f4f1ea]">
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
