import type { Config } from "tailwindcss";

// Màu theo DESIGN.md mục 3 — dùng tên vai trò, không gõ mã màu rải rác.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#0F766E", dark: "#115E59", light: "#CCFBF1" },
        accent: { DEFAULT: "#F59E0B", light: "#FEF3C7" },
        page: "#F8FAFC",
        card: "#FFFFFF",
        ink: "#0F172A",
        muted: "#475569",
        line: "#E2E8F0",
        success: { DEFAULT: "#16A34A", light: "#DCFCE7" },
        warning: { DEFAULT: "#D97706", light: "#FEF3C7" },
        danger: { DEFAULT: "#DC2626", light: "#FEE2E2" },
      },
      fontFamily: {
        sans: ["var(--font-be-vietnam)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "page-title": ["32px", { lineHeight: "40px", fontWeight: "700" }],
        "section-title": ["24px", { lineHeight: "32px", fontWeight: "700" }],
        body: ["16px", "24px"],
        caption: ["14px", "20px"],
      },
      maxWidth: { content: "1100px" },
      borderRadius: { card: "12px", btn: "8px" },
      boxShadow: { soft: "0 1px 3px rgba(15, 23, 42, 0.06)" },
    },
  },
  plugins: [],
};
export default config;
