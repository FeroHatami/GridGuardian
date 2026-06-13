import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        surface: "#080c10",
        panel: "#10151a",
        panel2: "#151b22",
        line: "#26313a",
        cyan: "#20d3ee",
        green: "#54f2a4",
        amber: "#f6b84b",
        red: "#ff5c6c"
      },
      boxShadow: {
        glow: "0 0 28px rgba(32, 211, 238, 0.16)"
      }
    }
  },
  plugins: []
};

export default config;

