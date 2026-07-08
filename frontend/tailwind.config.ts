import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#0B0B0C',
        ink: '#0E0D0D',
        surface: '#151313',
        surfaceAlt: '#1F1A17',
        mahogany: '#5C2A1E',
        mahoganyDeep: '#3A1B13',
        accent: { DEFAULT: '#B0201A', hover: '#8F1712', muted: 'rgba(176,32,26,0.14)' },
        gold: { DEFAULT: '#C9A24B', bright: '#E4C578', dim: 'rgba(201,162,75,0.35)' },
        textPrimary: '#F5F1EA',
        textSecondary: '#A79C8E',
        textMuted: '#736A5F',
        estadoPagada: '#3F7A4E',
        estadoPendiente: '#C9A24B',
        estadoCancelada: '#5A534C',
        estadoPostergada: '#3C6E8F',
        border: 'rgba(201,162,75,0.18)',
        borderStrong: 'rgba(201,162,75,0.4)',
      },
      fontFamily: {
        display: ['"Shippori Mincho"', 'serif'],
        body: ['"Zen Kaku Gothic New"', 'sans-serif'],
      },
      letterSpacing: {
        wideish: '0.08em',
        widest2: '0.32em',
      },
      backgroundImage: {
        grain:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E\")",
        'radial-vignette': 'radial-gradient(120% 100% at 50% 0%, rgba(92,42,30,0.28) 0%, rgba(11,11,12,0) 55%)',
      },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'fade-up': { from: { opacity: '0', transform: 'translateY(14px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'draw-line': { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
      },
      animation: {
        'fade-in': 'fade-in 600ms ease-out both',
        'fade-up': 'fade-up 700ms cubic-bezier(0.22,1,0.36,1) both',
        'draw-line': 'draw-line 900ms cubic-bezier(0.22,1,0.36,1) both',
      },
    },
  },
  plugins: [],
} satisfies Config;
