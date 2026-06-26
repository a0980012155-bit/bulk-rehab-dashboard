import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172026",
        mist: "#f4f6f4",
        moss: "#5f7a61",
        coral: "#d76f50",
        oat: "#efe9dc"
      }
    }
  },
  plugins: []
};

export default config;
