export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0b1220",
        navy: "#102033",
        aqua: "#0ea5b7",
        mint: "#18b981",
        frost: "#f4f8fb",
        graphite: "#334155"
      },
      boxShadow: {
        glow: "0 24px 70px rgba(15, 23, 42, 0.10)",
        focus: "0 0 0 4px rgba(14, 165, 183, 0.14)"
      }
    }
  },
  plugins: []
};
