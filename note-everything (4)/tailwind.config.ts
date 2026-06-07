import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0F1419",
        foreground: "#FFFFFF",
        primary: "#E63946",
        "primary-dark": "#B81C27",
        accent: "#FF6B35",
        "accent-dark": "#E55A1E",
        border: "#1E2A3A",
        muted: "#2A3A4A",
        card: "#151E2B",
        "card-foreground": "#FFFFFF",
        success: "#2ECC71",
        warning: "#F39C12",
        error: "#E74C3C",
      },
      fontFamily: {
        sans: ["var(--font-geist)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config

export default config
