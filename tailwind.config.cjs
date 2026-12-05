const fs = require('fs');
const path = require('path');

const engineSrc = path.join(__dirname, '../theme-engine/src');
const engineContent = fs.existsSync(engineSrc)
  ? `${engineSrc}/**/*.{js,ts,jsx,tsx}`
  : './node_modules/@salla.sa/twilight-theme-engine/dist/**/*.js';

/** @type {import('tailwindcss').Config} */
module.exports = {
  important: false,
  content: [
    './app/**/*.{js,ts,jsx,tsx,scss,css}',
    engineContent,
    './node_modules/@salla.sa/twilight-components-react/dist/**/*.js',
  ],
  safelist: ['object-contain', 'object-cover', 'object-top', 'object-center', 'object-bottom'],
  darkMode: 'class',
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: '16px',
        md: '24px',
        xl: '32px',
      },
      screens: {
        '2xl': '1360px',
      },
    },
    fontFamily: {
      sans: ['var(--font-main)', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      primary: 'var(--font-main)',
      editorial: ['var(--noir-font-display)', 'Georgia', 'Times New Roman', 'serif'],
    },
    extend: {
      transitionTimingFunction: {
        noir: 'cubic-bezier(0.22, 1, 0.36, 1)',
        elastic: 'cubic-bezier(0.55, 0, 0.1, 1)',
      },
      colors: {
        dark: '#171717',
        darker: '#0D0D0D',
        danger: '#8B2626',
        primary: 'var(--color-primary)',
        'primary-dark': 'var(--color-primary-dark)',
        noir: {
          charcoal: 'var(--noir-charcoal, #171717)',
          ivory: 'var(--noir-ivory, #F6F2EB)',
          sand: 'var(--noir-sand, #DCD1C0)',
          gold: 'var(--noir-gold, #AA9168)',
          white: 'var(--noir-white, #FFFFFF)',
          muted: 'var(--noir-muted, #77736C)',
          bg: 'var(--noir-bg, #FFFFFF)',
          surface: 'var(--noir-surface, #F6F2EB)',
          ink: 'var(--noir-ink, #171717)',
          accent: 'var(--noir-accent, #AA9168)',
          'btn-bg': 'var(--noir-btn-bg, #171717)',
          'btn-text': 'var(--noir-btn-text, #FFFFFF)',
        },
      },
      spacing: {
        3.75: '15px',
        7.5: '30px',
        18: '4.5rem',
        22: '5.5rem',
        100: '28rem',
      },
      borderRadius: {
        none: '0px',
        tiny: '2px',
        DEFAULT: '2px',
        md: '4px',
        large: '6px',
        big: '12px',
      },
      fontSize: {
        xxxs: '9px',
        xxs: '11px',
        '22px': '22px',
        'title-size': '44px',
      },
      boxShadow: {
        default: '0 1px 2px rgba(23, 23, 23, 0.04)',
        top: '0 -1px 12px rgba(23, 23, 23, 0.05)',
        md: '0 8px 24px rgba(23, 23, 23, 0.06)',
        dropdown: '0 12px 32px rgba(23, 23, 23, 0.08)',
        light: '0 4px 16px rgba(23, 23, 23, 0.05)',
        huge: '0 18px 40px rgba(23, 23, 23, 0.10)',
      },
      zIndex: {
        1: '1',
        2: '2',
        '-1': '-1',
      },
      screens: {
        xxs: { min: '380px', max: '479px' },
        xs: '480px',
      },
      keyframes: {
        slideUpFromBottom: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0%)', opacity: '1' },
        },
        slideDownFromBottom: {
          '0%': { transform: 'translateY(0%)', opacity: '1' },
          '100%': { transform: 'translateY(100%)', opacity: '0' },
        },
      },
      animation: {
        slideUpFromBottom: 'slideUpFromBottom .35s cubic-bezier(0.22, 1, 0.36, 1)',
        slideDownFromBottom: 'slideDownFromBottom .35s cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  corePlugins: {
    outline: false,
  },
  plugins: [require('@salla.sa/twilight-tailwind-theme'), require('@tailwindcss/forms')],
};
