import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: "#EFE6D2", light: "#F6F1E6" },
        kraft: "#E4D2AE",
        ink: "#1A1714",
        red: { DEFAULT: "#D2261C", deep: "#A81E17" },
        maroon: "#6E1C18",
        "gray-photo": "#8A8780",
      },
      fontFamily: {
        display: ["var(--font-oswald)", "Oswald", "sans-serif"],
        sans: ["var(--font-roboto-condensed)", "Roboto Condensed", "PT Sans Narrow", "sans-serif"],
        mono: ["var(--font-pt-mono)", "PT Mono", "monospace"],
      },
      borderRadius: { none: "0" },
    },
  },
  plugins: [],
};

export default config;
