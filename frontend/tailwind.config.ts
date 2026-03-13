import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        rose: {
          DEFAULT: "#f43f5e",
          dark: "#be123c",
          50: "#fff1f2",
          100: "#ffe4e6",
          400: "#fb7185",
          500: "#f43f5e",
          600: "#e11d48",
          700: "#be123c",
          800: "#9f1239",
        },
        card: "#161616",
        "gray-card": "#1a1a1a",
      },
      fontFamily: {
        sans: ["Inter", "Helvetica Neue", "Arial", "sans-serif"],
      },
      animation: {
        "pulse-rose": "pulse-rose 2s ease-in-out infinite",
        "slide-in": "slideInFromRight 0.4s ease-out",
      },
    },
  },
  plugins: [],
};
export default config;
