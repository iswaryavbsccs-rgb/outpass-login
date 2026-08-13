/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        gobi: {
          maroon: "#7A0016",
          darkMaroon: "#52000E",
          lightMaroon: "#9B001E",
          gold: "#D4AF37",
          lightGold: "#F5E093",
          navy: "#0F172A",
          cream: "#FDFBF7",
          emerald: "#059669",
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['Outfit', 'Inter', 'sans-serif'],
      },
      boxShadow: {
        'gobi': '0 10px 25px -5px rgba(122, 0, 22, 0.1), 0 8px 10px -6px rgba(122, 0, 22, 0.05)',
        'card': '0 4px 20px 0 rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
