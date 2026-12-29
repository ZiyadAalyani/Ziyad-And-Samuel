import React, { useMemo } from 'react';

interface QRCodeSvgProps {
  value: string;
  size?: number;
  className?: string;
}

/**
 * Generates a crisp deterministic matrix QR-style pass emblem for demo tickets.
 */
export const QRCodeSvg: React.FC<QRCodeSvgProps> = ({ value, size = 148, className = '' }) => {
  const cells = useMemo(() => {
    const n = 21;
    const grid: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));

    const drawFinder = (ox: number, oy: number) => {
      for (let y = 0; y < 7; y += 1) {
        for (let x = 0; x < 7; x += 1) {
          const border = x === 0 || x === 6 || y === 0 || y === 6;
          const center = x >= 2 && x <= 4 && y >= 2 && y <= 4;
          grid[oy + y][ox + x] = border || center;
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(n - 7, 0);
    drawFinder(0, n - 7);

    let hash = 2166136261;
    for (let i = 0; i < value.length; i += 1) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    for (let y = 0; y < n; y += 1) {
      for (let x = 0; x < n; x += 1) {
        const inFinder =
          (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
        if (inFinder) continue;
        if (x === 6 || y === 6) {
          grid[y][x] = (x + y) % 2 === 0;
          continue;
        }
        hash ^= (x * 37 + y * 17) & 0xff;
        hash = Math.imul(hash, 16777619);
        grid[y][x] = (Math.abs(hash) % 100) < 52;
      }
    }

    return grid;
  }, [value]);

  return (
    <div
      className={`inline-flex items-center justify-center rounded-2xl bg-white p-3 shadow-[0_0_28px_rgba(0,229,255,0.28)] ${className}`}
      style={{ width: size + 24, height: size + 24 }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 21 21"
        role="img"
        aria-label={`Demo QR code for ${value}`}
      >
        {cells.map((row, y) =>
          row.map((on, x) =>
            on ? <rect key={`${x}-${y}`} x={x} y={y} width={0.96} height={0.96} rx={0.14} fill="#040b24" /> : null
          )
        )}
      </svg>
    </div>
  );
};
