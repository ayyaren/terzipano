/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf4f3', 100: '#fbe8e5', 200: '#f8d4cf', 300: '#f2b4ab',
          400: '#e88a7c', 500: '#da6352', 600: '#c54a39', 700: '#a53b2d',
          800: '#893429', 900: '#723127',
        },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
}
