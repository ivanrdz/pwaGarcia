/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#fdf2f5',
          100: '#fbe8ed',
          200: '#f8d0db',
          300: '#f2a7bc',
          400: '#e87298',
          500: '#d44474',
          600: '#9a2242',
          700: '#7e1b36',
          800: '#69162c',
        }
      }
    }
  },
  plugins: []
}
