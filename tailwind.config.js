/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#090d16',
          900: '#0d1321',
          800: '#111827',
          700: '#1a2336',
        },
        metallurgy: {
          blue: '#1E40AF',
          tag: '#2563EB',
          feed: '#92400E',
          slurry: '#374151',
          water: '#0284C7',
          conc: '#D97706',
          tails: '#64748B',
          reagent: '#7C3AED',
          air: '#0891B2',
          border: '#334155',
          body: '#F8FAFC',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'Fira Code', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
};
