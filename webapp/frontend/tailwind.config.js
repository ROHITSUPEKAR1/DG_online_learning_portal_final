/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--color-background)',
        card: 'var(--color-card)',
        primary: {
          DEFAULT: 'var(--color-primary)',
          foreground: '#ffffff',
        },
        secondary: {
          DEFAULT: 'var(--color-secondary)',
          foreground: '#ffffff',
        },
        accent: 'var(--color-accent)',
        border: 'var(--color-border)',
        muted: {
          DEFAULT: 'var(--color-card)',
          foreground: 'var(--color-text-muted)',
        },
        // Preserve some navys if needed for legacy, or re-map them to dark tones
        navy: {
          50: '#e6eef9',
          100: '#ccddf3',
          200: '#99bbe7',
          300: '#6699db',
          400: '#3377cf',
          500: '#0055c3',
          600: '#00449c',
          700: '#003375',
          800: '#0b0b15', // Remapped to bg
          900: '#05050a', // Remapped to darker bg
          950: '#000000',
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'active-nav': 'linear-gradient(90deg, rgba(139, 92, 246, 0.15) 0%, rgba(139, 92, 246, 0) 100%)', // Matches #8b5cf6
        'promo-card': 'linear-gradient(135deg, #8b5cf6 0%, #4f46e5 100%)',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
