/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#17201f",
        forest: "#174d3f",
        "forest-bright": "#1d6b55",
        canvas: "#f4f6f3",
        line: "#d9dfdb",
        emergency: "#c93f3b",
        warning: "#d99122",
        calm: "#277b73"
      },
      boxShadow: {
        panel: "0 1px 2px rgba(23, 32, 31, 0.06), 0 6px 18px rgba(23, 32, 31, 0.04)"
      }
    }
  },
  plugins: []
};

