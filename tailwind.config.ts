import type { Config } from "tailwindcss";

/**
 * Clean default Tailwind palette. The proof viewer relies on the standard
 * color scales (sky-*, rose-*, amber-*, slate-*, emerald-*), so no custom
 * color overrides are added here.
 */
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {}
  },
  plugins: []
};

export default config;
