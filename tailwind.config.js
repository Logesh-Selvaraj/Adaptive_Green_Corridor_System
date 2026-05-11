/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        neon: {
          red:   '#ff2d55',
          green: '#00ff88',
          blue:  '#00cfff',
          amber: '#ffb800',
          purple: '#bf5af2',
        },
        dark: {
          900: '#050810',
          800: '#0a0f1e',
          700: '#0d1428',
          600: '#111827',
          500: '#1a2236',
          400: '#243049',
        },
      },
      boxShadow: {
        'neon-red':   '0 0 8px #ff2d55, 0 0 20px #ff2d5540',
        'neon-green': '0 0 8px #00ff88, 0 0 20px #00ff8840',
        'neon-blue':  '0 0 8px #00cfff, 0 0 20px #00cfff40',
        'neon-amber': '0 0 8px #ffb800, 0 0 20px #ffb80040',
        'neon-purple': '0 0 8px #bf5af2, 0 0 20px #bf5af240',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.5)',
      },

      backdropBlur: {
        xs: '2px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-slow':  'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ping-slow':   'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'spin-slow':   'spin 8s linear infinite',
        'glow-red':    'glowRed 2s ease-in-out infinite alternate',
        'glow-green':  'glowGreen 2s ease-in-out infinite alternate',
        'glow-blue':   'glowBlue 2s ease-in-out infinite alternate',
        'marquee':     'marquee 20s linear infinite',
        'float':       'float 4s ease-in-out infinite',
        'siren':       'siren 0.5s ease-in-out infinite alternate',
        'gradient-x':  'gradient-x 3s ease infinite',
        'shine':       'shine 2s infinite',
      },
      keyframes: {
        glowRed: {
          '0%':   { boxShadow: '0 0 4px #ff2d55, 0 0 10px #ff2d5530' },
          '100%': { boxShadow: '0 0 12px #ff2d55, 0 0 30px #ff2d5580' },
        },
        glowGreen: {
          '0%':   { boxShadow: '0 0 4px #00ff88, 0 0 10px #00ff8830' },
          '100%': { boxShadow: '0 0 12px #00ff88, 0 0 30px #00ff8880' },
        },
        glowBlue: {
          '0%':   { boxShadow: '0 0 4px #00cfff, 0 0 10px #00cfff30' },
          '100%': { boxShadow: '0 0 12px #00cfff, 0 0 30px #00cfff80' },
        },
        marquee: {
          '0%':   { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-8px)' },
        },
        siren: {
          '0%':   { backgroundColor: '#ff2d5520', borderColor: '#ff2d55' },
          '100%': { backgroundColor: '#ff2d5540', borderColor: '#ff000080' },
        },
        'gradient-x': {
          '0%, 100%': { 'background-size': '200% 200%', 'background-position': 'left center' },
          '50%': { 'background-size': '200% 200%', 'background-position': 'right center' },
        },
        'shine': {
          '100%': { left: '125%' },
        },
      },

    },
  },
  plugins: [],
}
