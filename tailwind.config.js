/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,jsx,ts,tsx}",
    "./src/components/**/*.{js,jsx,ts,tsx}",
    "./src/screen/**/*.{js,jsx,ts,tsx}",      // ← MANQUAIT : c'est là que sont vos écrans
    "./src/navigation/**/*.{js,jsx,ts,tsx}",  // ← par précaution
    "./components/**/*.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
  ],

  presets: [require("nativewind/preset")],

  theme: {
    extend: {
      colors: {
        sj: {
          primary: "#2C87F0",
          "primary-dark": "#1771CB",
          "primary-text": "#1468C4",
          "primary-light": "#EAF3FD",

          ink: "#0B1824",
          gray: "#647482",
          bg: "#F3F7FB",

          border: "#E4EDF5",
          "border-strong": "#DCE6F0",

          chip: "#EAF1F7",
          success: "#10B981",
        },
      },

      fontFamily: {
        jakarta: ["PlusJakartaSans_400Regular"],
        "jakarta-medium": ["PlusJakartaSans_500Medium"],
        "jakarta-semibold": ["PlusJakartaSans_600SemiBold"],
        "jakarta-bold": ["PlusJakartaSans_700Bold"],
        "jakarta-extrabold": ["PlusJakartaSans_800ExtraBold"],
      },
    },
  },

  plugins: [],
};