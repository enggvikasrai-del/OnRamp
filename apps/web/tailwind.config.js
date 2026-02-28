/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#EEF4FF',
          100: '#D9E8FF',
          500: '#1A6CF8',
          600: '#155ED9',
          700: '#1049A8',
        },
        navy: {
          800: '#0D1B2A',
          900: '#07111A',
          950: 'rgba(7,17,26,0.85)',
        },
      },
      boxShadow: {
        'elev-1': '0 1px 3px rgba(0,0,0,0.12)',
        'elev-2': '0 4px 6px rgba(0,0,0,0.12)',
        'elev-3': '0 10px 15px rgba(0,0,0,0.2)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
