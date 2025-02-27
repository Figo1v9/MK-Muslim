import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1rem",
        sm: "1.5rem",
        md: "2rem",
      },
      screens: {
        xs: "100%",
        sm: "540px",
        md: "720px",
        lg: "960px",
        xl: "1140px",
        "2xl": "1320px",
      },
    },
    extend: {
      screens: {
        xs: "360px", // إضافة شاشة صغيرة للهواتف الصغيرة
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top)',
        'safe-bottom': 'env(safe-area-inset-bottom)',
        'safe-left': 'env(safe-area-inset-left)',
        'safe-right': 'env(safe-area-inset-right)',
      },
      colors: {
        border: "rgba(255, 255, 255, 0.1)",
        foreground: "rgb(var(--foreground) / <alpha-value>)",
        primary: {
          DEFAULT: "#0A3622",
          50: "#E6F2ED",
          100: "#CCE5DB",
          200: "#99CBB7",
          300: "#66B093",
          400: "#33966F",
          500: "#0A3622",
          600: "#092F1D",
          700: "#082819",
          800: "#072214",
          900: "#061C10",
          950: "#051B11",
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT: "#134E4A",
          50: "#E7F0F0",
          100: "#CFE2E1",
          200: "#9FC5C3",
          300: "#6FA8A4",
          400: "#3F8B86",
          500: "#134E4A",
          600: "#10433F",
          700: "#0E3835",
          800: "#0C2E2B",
          900: "#0A2422",
          950: "#091F1D",
          foreground: "#ffffff",
        },
        accent: {
          DEFAULT: "#10B981",
          50: "#E7F8F3",
          100: "#CFF1E7",
          200: "#9FE3CF",
          300: "#6FD5B7",
          400: "#3FC79F",
          500: "#10B981",
          600: "#0E9E6E",
          700: "#0D845B",
          800: "#0B6A49",
          900: "#095136",
          950: "#07422C",
          foreground: "#ffffff",
        },
        background: "#051B11",
        card: "rgba(255, 255, 255, 0.05)",
      },
      fontFamily: {
        arabic: ["Noto Sans Arabic", "sans-serif"],
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-out",
        "slide-in": "slide-in 0.5s ease-out",
        "scale-in": "scale-in 0.3s ease-out",
        "slide-in-bottom": "slide-in-bottom 0.5s ease-out",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-in": {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "slide-in-bottom": {
          "0%": { transform: "translateY(100%)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "scale-in": {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    require("tailwindcss-safe-area"),
    function ({ addUtilities }) {
      const newUtilities = {
        '.safe-padded': {
          paddingTop: 'max(env(safe-area-inset-top), 1rem)',
          paddingBottom: 'max(env(safe-area-inset-bottom), 1rem)',
          paddingLeft: 'max(env(safe-area-inset-left), 1rem)',
          paddingRight: 'max(env(safe-area-inset-right), 1rem)',
        },
        '.safe-top': {
          paddingTop: 'max(env(safe-area-inset-top), 1rem)',
        },
        '.safe-bottom': {
          paddingBottom: 'max(env(safe-area-inset-bottom), 1rem)',
        },
        '.status-bar-padding': {
          paddingTop: 'env(safe-area-inset-top)',
        },
        '.notch-padding': {
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)',
        },
      }
      addUtilities(newUtilities, ['responsive']);
    },
  ],
} satisfies Config;
