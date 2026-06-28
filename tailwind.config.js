/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        gov: {
          50:  '#e8f0fe',
          100: '#c5d8fc',
          200: '#9ebff9',
          300: '#6fa0f6',
          400: '#4a87f4',
          500: '#1a6ef2',
          600: '#1059cc',
          700: '#0d47a1',
          800: '#0a3880',
          900: '#072860',
        },
        cm: {
          green:  '#007A33',
          red:    '#CE1126',
          yellow: '#FCD116',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
