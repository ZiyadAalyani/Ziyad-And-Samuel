/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          700: '#1f242c',
          800: '#14181f',
          850: '#0d1015',
          900: '#080a0e',
          950: '#050608',
        },
        gold: {
          100: '#ecfeff',
          200: '#cffafe',
          300: '#99f6e4',
          400: '#5eead4',
          500: '#2dd4bf',
          600: '#14b8a6',
          700: '#0f766e',
        },
        burgundy: {
          700: '#4a2127',
          900: '#231013',
        },
        ivory: '#f4f4f5',
        champagne: '#a1a1aa',
        cyanGlow: '#7ce8e0',
        amberLux: '#7ce8e0',
        goldSeat: '#f5be41',
      },
      fontFamily: {
        display: ['"Instrument Serif"', '"Playfair Display"', 'Georgia', 'serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'royal-gold': '0 10px 30px rgba(0, 0, 0, 0.5)',
        'royal-soft': '0 16px 46px rgba(0, 0, 0, 0.6)',
        glass: '0 12px 42px rgba(0, 0, 0, 0.6)',
      },
    },
  },
  plugins: [],
};
