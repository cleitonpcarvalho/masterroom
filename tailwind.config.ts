import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-hanken)", "system-ui", "sans-serif"],
      },

      colors: {
        // ── Brand ──────────────────────────────────────────────────
        primary: {
          DEFAULT: "#8B5CF6",
          50:  "#F5F3FF",
          100: "#EDE9FE",
          200: "#DDD6FE",
          300: "#C4B5FD",
          400: "#A78BFA",
          500: "#8B5CF6",
          600: "#7C3AED",
          700: "#6D28D9",
          800: "#5B21B6",
          900: "#4C1D95",
          950: "#2E1065",
        },
        secondary: {
          DEFAULT: "#6366F1",
          50:  "#EEF2FF",
          100: "#E0E7FF",
          200: "#C7D2FE",
          300: "#A5B4FC",
          400: "#818CF8",
          500: "#6366F1",
          600: "#4F46E5",
          700: "#4338CA",
          800: "#3730A3",
          900: "#312E81",
          950: "#1E1B4B",
        },
        tertiary: {
          DEFAULT: "#D8B4FE",
          light:   "#F3E8FF",
          dark:    "#C084FC",
        },

        // ── Surface / Neutral (dark purple-tinted) ─────────────────
        surface: {
          base:        "#0F0F12",
          raised:      "#141420",
          elevated:    "#1A1A28",
          interactive: "#1E1E2E",
          hover:       "#252538",
          overlay:     "#2A2A40",
        },

        // ── Border ─────────────────────────────────────────────────
        border: {
          subtle:  "#1A1A28",
          default: "#252538",
          strong:  "#3A3A52",
        },

        // ── Text ───────────────────────────────────────────────────
        content: {
          primary:   "#F0F0FA",
          secondary: "#9090A8",
          muted:     "#5A5A70",
          inverse:   "#0F0F12",
        },

        // ── Semantic ───────────────────────────────────────────────
        success: { DEFAULT: "#22C55E", subtle: "#16A34A1A" },
        warning: { DEFAULT: "#F59E0B", subtle: "#F59E0B1A" },
        danger:  { DEFAULT: "#EF4444", subtle: "#EF44441A" },
        info:    { DEFAULT: "#38BDF8", subtle: "#38BDF81A" },
      },

      borderRadius: {
        sm:   "6px",
        md:   "10px",
        lg:   "14px",
        xl:   "18px",
        "2xl":"24px",
        "3xl":"32px",
        full: "9999px",
      },

      boxShadow: {
        "glow-primary": "0 0 20px rgba(139, 92, 246, 0.25)",
        "glow-sm":      "0 0 10px rgba(139, 92, 246, 0.15)",
        "surface":      "0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)",
        "surface-lg":   "0 4px 16px rgba(0,0,0,0.5)",
        "card":         "0 2px 8px rgba(0,0,0,0.4)",
      },

      backgroundImage: {
        "gradient-primary":  "linear-gradient(135deg, #8B5CF6, #6366F1)",
        "gradient-surface":  "linear-gradient(180deg, #1A1A28 0%, #141420 100%)",
        "gradient-overlay":  "linear-gradient(180deg, transparent 0%, #0F0F12 100%)",
      },

      animation: {
        "fade-in":    "fadeIn 0.15s ease-out",
        "slide-in":   "slideIn 0.2s ease-out",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },

      keyframes: {
        fadeIn:  { from: { opacity: "0" }, to: { opacity: "1" } },
        slideIn: { from: { transform: "translateX(-100%)" }, to: { transform: "translateX(0)" } },
      },
    },
  },
  plugins: [],
};

export default config;
