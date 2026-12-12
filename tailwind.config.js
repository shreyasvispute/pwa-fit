/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // All palette values are theme-driven CSS variables defined in src/index.css.
        // The `rgb(var(--c-x) / <alpha-value>)` form keeps Tailwind's /opacity modifiers working.
        ink: {
          DEFAULT: 'rgb(var(--c-ink) / <alpha-value>)',
          soft: 'rgb(var(--c-ink-soft) / <alpha-value>)',
          muted: 'rgb(var(--c-ink-muted) / <alpha-value>)'
        },
        surface: {
          DEFAULT: 'rgb(var(--c-surface) / <alpha-value>)',
          alt: 'rgb(var(--c-surface-alt) / <alpha-value>)',
          sunken: 'rgb(var(--c-surface-sunken) / <alpha-value>)'
        },
        brand: {
          DEFAULT: 'rgb(var(--c-brand) / <alpha-value>)',
          deep: 'rgb(var(--c-brand-deep) / <alpha-value>)',
          soft: 'rgb(var(--c-brand-soft) / <alpha-value>)'
        },
        accent: {
          orange: 'rgb(var(--c-accent-orange) / <alpha-value>)',
          purple: 'rgb(var(--c-accent-purple) / <alpha-value>)',
          blue: 'rgb(var(--c-accent-blue) / <alpha-value>)'
        },
        line: 'rgb(var(--c-line) / <alpha-value>)'
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)']
      },
      borderRadius: {
        '2xl': 'var(--r-2xl)',
        '3xl': 'var(--r-3xl)'
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        edge: 'var(--shadow-edge)',
        edgeMuted: 'var(--shadow-edge-muted)',
        pop: 'var(--shadow-pop)'
      },
      keyframes: {
        pop: {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.08)' },
          '100%': { transform: 'scale(1)' }
        },
        slideUp: {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        ringPulse: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.55' }
        }
      },
      animation: {
        pop: 'pop 280ms cubic-bezier(0.34, 1.56, 0.64, 1)',
        slideUp: 'slideUp 220ms ease-out',
        ringPulse: 'ringPulse 1s ease-in-out infinite'
      }
    }
  },
  plugins: []
};
