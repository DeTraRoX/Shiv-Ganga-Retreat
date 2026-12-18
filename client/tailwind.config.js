/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fff9ed',
          100: '#feefd0',
          200: '#fcdca0',
          300: '#f9c265',
          400: '#f39f32',
          500: '#e07c1e',
          600: '#c25e14',
          700: '#9c4514',
          800: '#7e3717',
          900: '#672e16',
        },
        teal: {
          50: '#f2f6fb',
          100: '#e1ebf6',
          200: '#c7d9ee',
          300: '#9cbde2',
          400: '#6c98d2',
          500: '#4977bf',
          600: '#345ba5',
          700: '#274786',
          800: '#1b3463',
          900: '#10203d',
          950: '#081225',
        },
        copper: {
          50: '#fdf5f0',
          100: '#fae6da',
          400: '#e37e4a',
          500: '#cf5f2b',
          600: '#b3471b',
        },
        jade: {
          50: '#eefaf6',
          500: '#169c78',
          600: '#0e7c5f',
        },
        cream: '#fcf8f2',
        ivory: '#fffdf9',
        sand: '#f5ede2',
        ink: '#151c28',
      },
      fontFamily: {
        display: ['Playfair Display', 'Cormorant Garamond', 'Georgia', 'serif'],
        body: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        premium: '0 25px 60px -15px rgba(16, 32, 61, 0.22)',
        card: '0 10px 35px -8px rgba(16, 32, 61, 0.10)',
        glow: '0 10px 32px rgba(224, 124, 30, 0.35)',
      },
      backgroundImage: {
        'hero-gradient':
          'linear-gradient(120deg, rgba(8,18,37,0.92) 0%, rgba(16,32,61,0.78) 48%, rgba(126,55,23,0.42) 100%)',
        'gold-gradient':
          'linear-gradient(135deg, #f39f32 0%, #e07c1e 52%, #c25e14 100%)',
        'teal-gradient':
          'linear-gradient(135deg, #081225 0%, #10203d 55%, #1b3463 100%)',
        'sanctuary-dark':
          'radial-gradient(circle at 15% 20%, rgba(243,159,50,0.18), transparent 42%), radial-gradient(circle at 85% 80%, rgba(73,119,191,0.22), transparent 45%), linear-gradient(160deg, #071022 0%, #0f1e3a 52%, #182b4d 100%)',
        'sunset-mesh':
          'radial-gradient(circle at top left, rgba(249,194,101,0.22), transparent 45%), radial-gradient(circle at bottom right, rgba(73,119,191,0.12), transparent 45%)',
      },
    },
  },
  plugins: [],
};
