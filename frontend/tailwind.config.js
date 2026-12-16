/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
        },
        cream: {
          50: "#fffbf7",
          100: "#fcf8f2",
          200: "#f7f1e6",
          300: "#efe6d5",
        },
        surface: "#ffffff",
        darkText: "#1c1917",
        mutedText: "#78716c",
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "sans-serif"],
        display: ['"Playfair Display"', "serif"],
      },
    },
  },
  plugins: [],
};