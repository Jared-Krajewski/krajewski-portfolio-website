/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        "linkedin-blue": "#0a66c2",
        "linkedin-dark": "#1d2226",
        "linkedin-bg": "#f3f2ef",
        cream: "#fff3e4",
      },
      fontFamily: {
        park: ['"National Park"', "Overpass", "system-ui", "sans-serif"],
      },
      keyframes: {
        twinkle: { "50%": { opacity: "0.15" } },
        drift: {
          from: { transform: "translateX(-70px)" },
          to: { transform: "translateX(110px)" },
        },
        rumble: {
          "0%, 100%": { transform: "translate(0, 0)" },
          "25%": { transform: "translate(0.7px, -0.8px)" },
          "50%": { transform: "translate(-0.6px, 0.6px)" },
          "75%": { transform: "translate(0.4px, 0.9px)" },
        },
        signal: {
          from: { transform: "scale(0.05)", opacity: "0.95" },
          to: { transform: "scale(1.5)", opacity: "0" },
        },
        nudge: { "0%, 100%": { translate: "0 2px" }, "50%": { translate: "0 -2px" } },
        appear: { from: { opacity: "0" }, to: { opacity: "1" } },
        deal: { from: { opacity: "0", transform: "scale(.82)" } },
        trace: { from: { strokeDashoffset: "1" }, to: { strokeDashoffset: "0" } },
      },
      animation: {
        twinkle: "twinkle 4s ease-in-out infinite",
        drift: "drift 90s ease-in-out infinite alternate",
        rumble: "rumble 0.16s linear infinite",
        signal: "signal 1.5s ease-out",
        nudge: "nudge 1.6s ease-in-out infinite",
        appear: "appear .2s ease-out",
        deal: "deal .32s cubic-bezier(.3,1.3,.6,1)",
        trace: "trace 2.6s linear",
      },
    },
  },
  plugins: [],
};
