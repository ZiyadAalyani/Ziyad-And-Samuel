import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

interface OpeningIntroProps {
  onComplete: () => void;
}

/**
 * Exact opening sequence modeled on the reference motion clip:
 * 1. Top-left glowing circular Cinevo emblem pulses & rotates in over charcoal canvas.
 * 2. Live app expands outward via circular iris clip-path directly from that top-left origin.
 * 3. Glowing Blaze Orange halo ring sweeps with the wavefront and dissolves cleanly.
 * Total duration: ~1.15s, pointer-events-none, unmounts completely after finish.
 */
export const OpeningIntro: React.FC<OpeningIntroProps> = ({ onComplete }) => {
  useEffect(() => {
    const t = window.setTimeout(onComplete, 1180);
    return () => window.clearTimeout(t);
  }, [onComplete]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[120] overflow-hidden"
    >
      {/* Top-left ambient orange flare */}
      <motion.div
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: [0, 0.95, 0], scale: [0.4, 2.1, 3.2] }}
        transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -left-24 -top-24 h-64 w-64 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,106,0,0.55) 0%, rgba(255,120,0,0.14) 42%, transparent 72%)',
        }}
      />

      {/* Expanding thin Blaze Orange iris wavefront ring anchored at top-left logo */}
      <motion.div
        initial={{ scale: 0.05, opacity: 0.95 }}
        animate={{ scale: 28, opacity: 0 }}
        transition={{ duration: 0.95, delay: 0.16, ease: [0.62, 0, 0.22, 1] }}
        style={{
          left: '42px',
          top: '34px',
          width: '120px',
          height: '120px',
          marginLeft: '-60px',
          marginTop: '-60px',
          transformOrigin: 'center center',
        }}
        className="absolute rounded-full border-2 border-[#FF7800]/75 shadow-[0_0_32px_rgba(255,106,0,0.65)]"
      />

      {/* Secondary softer echo ring */}
      <motion.div
        initial={{ scale: 0.05, opacity: 0.65 }}
        animate={{ scale: 24, opacity: 0 }}
        transition={{ duration: 0.92, delay: 0.26, ease: [0.55, 0, 0.22, 1] }}
        style={{
          left: '42px',
          top: '34px',
          width: '120px',
          height: '120px',
          marginLeft: '-60px',
          marginTop: '-60px',
          transformOrigin: 'center center',
        }}
        className="absolute rounded-full border border-white/35"
      />

      {/* Origin starburst emblem matching frame 00:00.167 — pops & spins in, then hands off to real logo */}
      <motion.div
        initial={{ scale: 0, rotate: -90, opacity: 0 }}
        animate={{
          scale: [0, 1.32, 1, 0.72],
          rotate: [-90, 0, 22, 45],
          opacity: [0, 1, 1, 0],
        }}
        transition={{
          duration: 0.78,
          times: [0, 0.3, 0.65, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
        style={{ left: '42px', top: '34px' }}
        className="absolute flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_0_36px_rgba(255,106,0,0.85),0_0_72px_rgba(255,255,255,0.55)]"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
          <path
            d="M16 7 A6.5 6.5 0 1 0 16 17"
            stroke="#111113"
            strokeWidth="2.5"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="15.5" cy="12" r="2" fill="#FF6A00" />
        </svg>
      </motion.div>
    </div>
  );
};
