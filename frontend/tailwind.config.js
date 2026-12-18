/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        blood: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          500: '#e11d48',
          600: '#c8102e',
          700: '#a30d24',
          800: '#7f0a1c',
          900: '#5c0714',
        },
        humanity: {
          50: '#ecfdf5',
          100: '#d1fae5',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
        },
      },
      fontFamily: {
        sans: ['var(--lb-font-family)', 'Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
