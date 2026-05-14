/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f4ede4",
        ink: "#0a0a0a",
        lime: "#c6f432",
        orange: "#ff5c1f",
        cobalt: "#2e4cff",
        bone: "#ffffff",
        canvas: "#000000",
      },
      fontFamily: {
        mono: [
          "JetBrains Mono",
          "Berkeley Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
      boxShadow: {
        brut: "4px 4px 0 0 #0a0a0a",
        "brut-sm": "2px 2px 0 0 #0a0a0a",
        "brut-lg": "6px 6px 0 0 #0a0a0a",
        "brut-pressed": "0 0 0 0 #0a0a0a",
      },
    },
  },
  plugins: [],
};
