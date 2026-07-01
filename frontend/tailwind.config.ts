/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#FFF2ED',
          100: '#FFD4C0',
          200: '#FFB088',
          300: '#FF8A54',
          400: '#FF7A3F',
          500: '#FF6B35',
          600: '#E55A2B',
          700: '#CC4A1F',
          800: '#B23B16',
          900: '#992C0E',
        },
        accent: {
          400: '#86E5D6',
          500: '#4ECDC4',
          600: '#3AB5AD',
        },
      },
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'PingFang SC', 'Microsoft YaHei', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
