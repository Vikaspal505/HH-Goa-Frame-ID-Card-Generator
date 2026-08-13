/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'brand-green': '#164A2E',
        'brand-gold': '#F5C518',
        'brand-pink': '#E8198B',
        'brand-black': '#0A0A0A',
      },
      fontFamily: {
        serif: ['var(--font-playfair)', 'Georgia', 'serif'],
        mono: ['var(--font-space-mono)', 'monospace'],
      },
      boxShadow: {
        'hard': '3px 3px 0px #0A0A0A',
        'hard-gold': '3px 3px 0px #F5C518',
        'hard-sm': '2px 2px 0px #0A0A0A',
      },
      dropShadow: {
        'hard': ['2px 2px 0px #0A0A0A'],
        'hard-gold': ['2px 2px 0px #F5C518'],
      },
    },
  },
  plugins: [],
}
