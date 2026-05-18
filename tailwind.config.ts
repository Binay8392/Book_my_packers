import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#14213d",
        canvas: "#f8f5ef",
        accent: "#ef8354",
        moss: "#3d5a40",
        border: "#d8d2c7"
      },
      boxShadow: {
        panel: "0 10px 35px rgba(20, 33, 61, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
