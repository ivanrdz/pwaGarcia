/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#fdf3f2',
          100: '#fbe5e4',
          200: '#f8cbca',
          300: '#f0a09e',
          400: '#e67572',
          500: '#d44a46',
          600: '#B5261E',
          700: '#961f18',
          800: '#7a1a14',
        }
      }
    }
  },
  plugins: []
}
