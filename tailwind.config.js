/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          darkest: '#0A1628',
          main: '#0D1B2A',
          card: '#112240',
        },
        accent: {
          teal: '#00E5B0',
          blue: '#3A86FF',
          red: '#FF4D4D',
          orange: '#FF9F43',
        },
        text: {
          primary: '#E8F0FE',
          secondary: '#8DA3BE',
        },
        border: {
          DEFAULT: '#1E3A5F',
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        card: '0 4px 24px rgba(0, 229, 176, 0.06)',
        'card-hover': '0 4px 24px rgba(0, 229, 176, 0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 200ms ease-out',
        shimmer: 'shimmer 1.5s infinite',
        'pulse-dot': 'pulseDot 2s ease-in-out infinite',
        spin: 'spin 0.8s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.5', transform: 'scale(0.85)' },
        },
      },
    },
  },
  plugins: [],
}
