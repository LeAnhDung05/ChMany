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
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
          50: "#EEF5F3",
          100: "#D7EAE5",
          200: "#B2D7CE",
          300: "#85BFB2",
          400: "#58A193",
          500: "#3B8175",
          600: "#2F665D",
          700: "#25534B",
          800: "#1E423C",
          900: "#17342F",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        success: {
          DEFAULT: "#2F665D",
          foreground: "#FCFBF8",
          50: "#EEF5F3",
          100: "#D7EAE5",
          600: "#2F665D",
          700: "#25534B",
        },
        warning: {
          DEFAULT: "#B85D38",
          foreground: "#FCFBF8",
          50: "#FDF4EE",
          100: "#FAE5D7",
          600: "#B85D38",
        },
        warm: {
          canvas: "#F4F1EA",
          paper: "#FCFBF8",
          sand: "#E6E0D6",
          oat: "#F3EFE7",
          ink: "#1F1D1A",
          stone: "#6F6A61",
          sage: "#2F665D",
          terracotta: "#B85D38",
          ochre: "#A96E2D",
          lavender: "#6D5CAE",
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

