import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: "var(--brand)",
        "brand-press": "var(--brand-press)",
        "brand-tint": "var(--brand-tint)",
        volt: "var(--volt)",
        "volt-soft": "var(--volt-soft)",
        canvas: "var(--canvas)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        label: "var(--label)",
        "label-2": "var(--label-2)",
        "label-3": "var(--label-3)",
        separator: "var(--separator)",
        fill: "var(--fill)",
      },
      borderRadius: {
        group: "18px",
        control: "10px",
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,.05)",
        glass: "0 10px 40px rgba(0,0,0,.14), 0 2px 6px rgba(0,0,0,.06)",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(.2,.8,.2,1)",
      },
    },
  },
  plugins: [],
};

export default config;
