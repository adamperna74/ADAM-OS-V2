import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        navy: { 50:'#f0f4ff', 100:'#e0e9ff', 400:'#6b8cff', 600:'#3d5eff', 700:'#2b4aff', 800:'#1a38e0', 900:'#0a0f1e', 950:'#060a14' },
        gold: { 400:'#f0c040', 500:'#e0b030' },
      }
    },
  },
  plugins: [],
}
export default config
