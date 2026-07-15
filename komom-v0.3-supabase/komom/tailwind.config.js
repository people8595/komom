/** KOMOM 디자인 시스템 토큰 */
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        coral: { DEFAULT: "#F2705B", deep: "#D9503C", soft: "#FDE4DE", pale: "#FBF0EB" },
        mint: { DEFAULT: "#7FCBBF", deep: "#3E9B8D", soft: "#E3F4F1" },
        cream: "#FDF8F0",
        sunny: { DEFAULT: "#F7C873", soft: "#FCEED3" },
        ink: { DEFAULT: "#3D3733", soft: "#7A716A", faint: "#B4ABA3" },
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', '"Gowun Dodum"', "sans-serif"],
      },
      borderRadius: { card: "20px", btn: "14px" },
      boxShadow: {
        card: "0 4px 18px rgba(217,80,60,0.08)",
        nav: "0 -4px 20px rgba(61,55,51,0.08)",
      },
    },
  },
  plugins: [],
};
