import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 10px 40px rgba(255,255,255,0.45)"
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-10px) rotate(2deg)" }
        },
        packOpen: {
          "0%": { transform: "scale(1) rotateY(0deg)" },
          "35%": { transform: "scale(1.03) rotateY(-8deg)" },
          "100%": { transform: "scale(1.08) rotateY(16deg)", opacity: "0" }
        },
        cardReveal: {
          "0%": { transform: "translateY(20px) scale(0.95)", opacity: "0" },
          "100%": { transform: "translateY(0) scale(1)", opacity: "1" }
        }
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        "pack-open": "packOpen 650ms cubic-bezier(.2,.8,.2,1) forwards",
        "card-reveal": "cardReveal 420ms cubic-bezier(.2,.8,.2,1) forwards"
      }
    }
  },
  plugins: []
};

export default config;
