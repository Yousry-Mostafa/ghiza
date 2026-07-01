/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "../../packages/ui/src/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#2D6A4F",
        secondary: "#E9C46A",
        accent: "#F4A261",
        bg: "#FAFAF7",
      },
      fontFamily: {
        cairo: ["Cairo_700Bold"],
        notoSans: ["NotoSansArabic_400Regular"],
        inter: ["Inter_400Regular"],
      },
    },
  },
  plugins: [],
}
