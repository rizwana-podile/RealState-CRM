/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f4ff',
          100: '#e0e9fe',
          200: '#c7d6fe',
          300: '#a4bbfd',
          400: '#7a96fa',
          500: '#4f6bf5',
          600: '#3447ea',
          700: '#2734d4',
          800: '#232cae',
          900: '#1e2474',
          950: '#141846',
        },
      },
    },
  },
  plugins: [],
};