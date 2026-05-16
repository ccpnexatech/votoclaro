import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      // Paleta Voto Claro — contraste WCAG AA garantido
      colors: {
        brand: {
          // Verde Brasil — fundo principal
          900: '#0A3D2B',
          800: '#0E5038',
          700: '#115F43',
          600: '#157A54',
          DEFAULT: '#1A9966',
          400: '#2DBD80',
          100: '#D4F5E8',
          50:  '#EDFBF4',
        },
        // Neutros com contraste adequado
        neutral: {
          900: '#111827',
          800: '#1F2937',
          700: '#374151',
          600: '#4B5563',
          500: '#6B7280',
          400: '#9CA3AF',
          200: '#E5E7EB',
          100: '#F3F4F6',
          50:  '#F9FAFB',
        },
        // Semântico
        error:   '#DC2626',
        warning: '#D97706',
        success: '#16A34A',
      },
      // Fonte mínima WCAG: 16px = 1rem
      fontSize: {
        'xs':  ['0.75rem',  { lineHeight: '1.2' }],
        'sm':  ['0.875rem', { lineHeight: '1.4' }],
        'base':['1rem',     { lineHeight: '1.6' }],   // mínimo para corpo
        'lg':  ['1.125rem', { lineHeight: '1.6' }],
        'xl':  ['1.25rem',  { lineHeight: '1.4' }],
        '2xl': ['1.5rem',   { lineHeight: '1.3' }],
        '3xl': ['1.875rem', { lineHeight: '1.2' }],
      },
      // Toque mínimo WCAG: 48px
      spacing: {
        'touch': '3rem',  // 48px
      },
      // Breakpoints mobile-first (360–430px é o público primário)
      screens: {
        'xs':  '360px',
        'sm':  '430px',
        'md':  '768px',
        'lg':  '1024px',
        'xl':  '1280px',
      },
    },
  },
  plugins: [],
}

export default config
