import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#ecfdf8",
          100: "#d1faf0",
          200: "#a7f3e0",
          500: "#00D4AA",
          600: "#00b894",
          700: "#009b7d",
        },
        ink: {
          DEFAULT: "#18181B",
          800: "#27272A",
          700: "#3F3F46",
          600: "#52525B",
        },
        gold: {
          DEFAULT: "#C9A227",
          light: "#E8D5A3",
        },
        hermes: {
          DEFAULT: "#F37021",
          50: "#FFF4ED",
          100: "#FFE4D1",
          600: "#F37021",
          700: "#D95F16",
          glow: "#FF7700",
        },
        coral: {
          DEFAULT: "#FF6B4A",
          light: "#FF8F73",
        },
        violet: {
          DEFAULT: "#7C3AED",
          light: "#A78BFA",
        },
        fuchsia: {
          DEFAULT: "#D946EF",
          light: "#E879F9",
        },
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        DEFAULT: "var(--radius-md)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        full: "var(--radius-full)",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        premium: "var(--shadow-sm)",
        "premium-lg": "var(--shadow-lg)",
        dock: "var(--shadow-lg)",
        hover: "var(--shadow-md)",
      },
      transitionDuration: {
        fast: "var(--dur-fast)",
        DEFAULT: "var(--dur-base)",
        base: "var(--dur-base)",
        slow: "var(--dur-slow)",
      },
      transitionTimingFunction: {
        soft: "var(--ease-soft)",
      },
      backgroundImage: {
        "mesh-light":
          "radial-gradient(at 20% 20%, rgba(0,212,170,0.08) 0, transparent 50%), radial-gradient(at 80% 0%, rgba(217,70,239,0.07) 0, transparent 45%), radial-gradient(at 50% 100%, rgba(255,107,74,0.06) 0, transparent 40%)",
        "mesh-vivid":
          "radial-gradient(at 15% 10%, rgba(255,255,255,0.95) 0, transparent 45%), radial-gradient(at 85% 0%, rgba(243,112,33,0.06) 0, transparent 40%), radial-gradient(at 50% 100%, rgba(124,58,237,0.04) 0, transparent 42%)",
        "mesh-luminous":
          "radial-gradient(at 15% 10%, rgba(255,255,255,0.95) 0, transparent 45%), radial-gradient(at 85% 0%, rgba(243,112,33,0.06) 0, transparent 40%), radial-gradient(at 50% 100%, rgba(124,58,237,0.04) 0, transparent 42%)",
        "hero-spark":
          "linear-gradient(135deg, #18181B 0%, #27272A 40%, #0f172a 100%)",
        "hero-gold":
          "linear-gradient(135deg, #FFB800 0%, #FF6B4A 50%, #D946EF 100%)",
        "hero-video":
          "linear-gradient(135deg, #7C3AED 0%, #D946EF 45%, #FF6B4A 100%)",
        "hero-studio":
          "linear-gradient(135deg, #0066FF 0%, #00D4AA 55%, #7C3AED 100%)",
        "hero-invite":
          "linear-gradient(135deg, #FFB800 0%, #FF8F00 40%, #FF6B4A 100%)",
        "promo-bar":
          "linear-gradient(90deg, #0066FF 0%, #7C3AED 35%, #D946EF 65%, #FF6B4A 100%)",
        "promo-bar-gold":
          "linear-gradient(90deg, #FFB800 0%, #FF8F00 50%, #FF6B4A 100%)",
      },
      animation: {
        shimmer: "shimmer 2.5s linear infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        "gradient-x": "gradient-x 6s ease infinite",
        "result-enter": "result-enter var(--dur-slow) var(--ease-soft) forwards",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        "pulse-glow": {
          "0%, 100%": { boxShadow: "0 0 20px -4px rgba(255,184,0,0.4)" },
          "50%": { boxShadow: "0 0 32px -2px rgba(255,107,74,0.6)" },
        },
        "gradient-x": {
          "0%, 100%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
        },
        "result-enter": {
          "0%": { opacity: "0.85", transform: "scale(0.97)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
