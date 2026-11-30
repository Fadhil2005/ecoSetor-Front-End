/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        eco: {
          dark: '#143622',      // Panel kiri Auth
          primary: '#2E7D47',   // Tombol utama & aksen aktif
          hover: '#246339',     // Hover tombol utama
          soft: '#EAF5EE',      // Background badge/ikon hijau muda
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};