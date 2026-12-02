import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  safelist: [
    "from-blue-600",
    "via-indigo-600",
    "to-indigo-800",
    "from-emerald-600",
    "via-teal-600",
    "to-emerald-800",
    "from-purple-600",
    "via-violet-600",
    "to-purple-800",
    "from-rose-600",
    "via-red-600",
    "to-rose-800",
    "from-amber-600",
    "via-orange-600",
    "to-amber-800",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#3446C8",
          foreground: "#FFFFFF",
          50: "#EEF2FF",
          100: "#E0E7FF",
          200: "#C7D2FE",
          300: "#A5B4FC",
          400: "#818CF8",
          500: "#5965E8",
          600: "#3446C8",
          700: "#2734A6",
          800: "#1E2882",
          900: "#171F63",
        },
        secondary: {
          DEFAULT: "#5965E8",
          foreground: "#FFFFFF",
        },
        destructive: {
          DEFAULT: "#E15A5A",
          foreground: "#FFFFFF",
        },
        success: {
          DEFAULT: "#16A37A",
          foreground: "#FFFFFF",
          50: "#ECFDF5",
          100: "#D1FAE5",
          600: "#16A37A",
          700: "#0F766E",
        },
        warning: {
          DEFAULT: "#E9A23B",
          foreground: "#FFFFFF",
          50: "#FFFBEB",
          100: "#FEF3C7",
          600: "#D97706",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Educational Language Badges
        german: {
          DEFAULT: "#D97706",
          bg: "#FEF3C7",
          border: "#FDE68A",
        },
        chinese: {
          DEFAULT: "#DC2626",
          bg: "#FEE2E2",
          border: "#FECACA",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: [
          "var(--font-be-vietnam-pro)",
          "var(--font-inter)",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          "Roboto",
          '"Helvetica Neue"',
          "Arial",
          '"Noto Sans"',
          '"Liberation Sans"',
          "sans-serif",
          '"Apple Color Emoji"',
          '"Segoe UI Emoji"',
          '"Segoe UI Symbol"',
        ],
        chinese: [
          "var(--font-noto-sans-sc)",
          '"Noto Sans SC"',
          '"Noto Sans TC"',
          '"PingFang SC"',
          '"PingFang TC"',
          '"Hiragino Sans GB"',
          '"Microsoft YaHei"',
          '"Microsoft JhengHei"',
          '"WenQuanYi Micro Hei"',
          '"Noto Sans CJK SC"',
          "sans-serif",
        ],
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        pulseSlow: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "pulse-slow": "pulseSlow 2.5s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [],
};

export default config;

