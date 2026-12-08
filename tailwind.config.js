export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: {
    fontFamily: { sans: ['Manrope', 'system-ui', 'sans-serif'] },
    colors: { navy: { 950: '#0b1437', 900: '#111c44', 700: '#2b3674', 500: '#5a6794', 300: '#a3aed0', 100: '#e9edf7', 50: '#f6f8fc' },
      brand: { DEFAULT: '#4f46e5', 600: '#4338ca', 50: '#eef2ff' } } } },
  plugins: [],
}
