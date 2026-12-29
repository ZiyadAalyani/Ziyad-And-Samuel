/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          700: '#27272c',
          800: '#1c1c20',
          850: '#161619',
          900: '#111113',
          950: '#0b0b0d',
        },
        blaze: {
          300: '#ffa259',
          400: '#ff7800',
          500: '#ff6a00',
          600: '#cc5200',
          700: '#8a3300',
          900: '#331400',
        },
        gold: {
          100: '#fff2e6',
          200: '#ffd5b3',
          300: '#ff9d52',
          400: '#ff7800',
          500: '#ff6a00',
          600: '#cc5200',
          700: '#8a3300',
        },
        ivory: '#f5f5f4',
        champagne: '#a1a1aa',
        cyanGlow: '#ff6a00',
        amberLux: '#ff7800',
        goldSeat: '#ff7800',
      },
      fontFamily: {
        display: ['"Instrument Serif"', '"Playfair Display"', 'Georgia', 'serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        'royal-gold': '0 10px 30px rgba(255, 106, 0, 0.28)',
        'royal-soft': '0 16px 46px rgba(0, 0, 0, 0.6)',
        glass: '0 12px 42px rgba(0, 0, 0, 0.6)',
      },
    },
  },
  plugins: [],
};
