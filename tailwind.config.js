/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef7ff",
          100: "#d9edff",
          200: "#bce0ff",
          300: "#8ecdff",
          400: "#59b0ff",
          500: "#338bff",
          600: "#1b6af5",
          700: "#1454e1",
          800: "#1744b6",
          900: "#193c8f",
          950: "#142657",
        },
        hydration: "#38bdf8",
        diet: "#a78bfa",
        exercise: "#34d399",
      },
    },
  },
  plugins: [],
};
