/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'piano-dark': '#0a0e27',
        'piano-mid': '#1a1a3e',
        'octave-low': '#60a5fa',
        'octave-mid': '#34d399',
        'octave-high': '#fbbf24',
      },
      fontFamily: {
        game: ['"Press Start 2P"', 'monospace'],
      },
    },
  },
  plugins: [],
};
