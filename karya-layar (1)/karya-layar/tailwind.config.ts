import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "var(--ink)",
        fg: "var(--fg)",
        surface: "var(--surface)",
        line: "var(--line)",
        mute: "var(--mute)",
        accent: "var(--accent)",
      },
      fontFamily: {
        display: ["Satoshi", "Space Grotesk Variable", "system-ui", "sans-serif"],
        heading: ["Space Grotesk Variable", "system-ui", "sans-serif"],
        body: ["Inter Variable", "system-ui", "sans-serif"],
      },
      borderRadius: { DEFAULT: "0px", sm: "2px", md: "2px", lg: "2px" },
      maxWidth: { page: "1120px" },
    },
  },
  plugins: [],
};
export default config;
