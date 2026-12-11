/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        oryn: {
          navy: '#142C52',
          blue: '#3B82F6',
          soft: '#F8FAFC',
          green: '#16A34A',
          slate: '#64748B',
          text: '#0F172A',
          border: '#E2E8F0',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'Geist',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
