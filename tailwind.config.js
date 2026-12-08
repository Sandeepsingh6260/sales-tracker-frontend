/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: '#0F172A',
          dark: '#0B1120',
          light: '#FAFAF9',
        },
        aurora: {
          purple: '#7C3AED',
          pink: '#EC4899',
          cyan: '#06B6D4',
          slate: '#1E293B',
        },
        glass: {
          surface: 'rgba(30, 41, 59, 0.7)',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-hover': 'rgba(124, 58, 237, 0.4)',
        }
      },
      backdropBlur: {
        xs: '2px',
        glass: '12px',
        aurora: '20px',
      },
      boxShadow: {
        aurora: '0 8px 30px rgba(124, 58, 237, 0.08)',
        'aurora-lg': '0 12px 40px rgba(124, 58, 237, 0.15)',
        'aurora-table': '0 4px 20px rgba(124, 58, 237, 0.08)',
        glow: '0 0 20px -3px rgba(124, 58, 237, 0.4)',
        'glow-cyan': '0 0 20px -3px rgba(6, 182, 212, 0.4)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Georgia', 'serif'],
        tabular: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.25s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}