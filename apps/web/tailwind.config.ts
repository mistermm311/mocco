import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#050507',
          900: '#0a0a0c',
          800: '#111114',
          700: '#16161a',
          600: '#1c1c22',
          500: '#26262d',
          400: '#3a3a44',
        },
        silver: {
          50: '#f7f7f8',
          100: '#e9e9ec',
          200: '#cfcfd6',
          300: '#b3b3bd',
          400: '#9494a1',
          500: '#7a7a87',
          accent: '#c0c0c8',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'serif'],
      },
      letterSpacing: {
        brand: '0.18em',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s linear infinite',
        fadeUp: 'fadeUp 0.4s ease-out forwards',
      },
    },
  },
  plugins: [],
};

export default config;
