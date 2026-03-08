/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["Space Grotesk", "ui-sans-serif", "system-ui"],
        sans: ["Plus Jakarta Sans", "ui-sans-serif", "system-ui"],
      },
      colors: {
        ink: "rgb(var(--c-ink) / <alpha-value>)",
        paper: "rgb(var(--c-paper) / <alpha-value>)",
        wash: "rgb(var(--c-wash) / <alpha-value>)",
        brand: "rgb(var(--c-brand) / <alpha-value>)",
        mint: "rgb(var(--c-mint) / <alpha-value>)",
        sun: "rgb(var(--c-sun) / <alpha-value>)",
        rose: "rgb(var(--c-rose) / <alpha-value>)",
        line: "rgb(var(--c-line) / <alpha-value>)",
      },
      boxShadow: {
        glow: "0 10px 40px rgba(0,0,0,.12)",
        card: "0 14px 60px rgba(15,23,42,.08)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        pop: {
          "0%": { transform: "scale(.98)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "100% 50%" },
        },
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite",
        pop: "pop 180ms ease-out",
        shimmer: "shimmer 10s ease-in-out infinite",
      },
    },
  },
  plugins: [],
}
