module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: { navy: "#0b1f5b", royal: "#0c2774", gold: "#fbbc05", ink: "#07163f", muted: "#66708c", mist: "#f5f7fc", line: "#e5e9f0" },
      fontFamily: { sans: ["var(--font-sans)", "system-ui", "sans-serif"] },
      keyframes: {
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        float: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-8px)" } },
        aurora: { "0%,100%": { transform: "translate(0,0) scale(1)" }, "50%": { transform: "translate(40px,-30px) scale(1.15)" } },
        gradient: { to: { backgroundPosition: "200% center" } },
        rowIn: { from: { opacity: 0, transform: "translateY(14px) scale(.98)" }, to: { opacity: 1, transform: "none" } },
        ping2: { "75%,100%": { transform: "scale(2.2)", opacity: 0 } },
      },
      animation: {
        marquee: "marquee 40s linear infinite", float: "float 5s ease-in-out infinite",
        aurora: "aurora 14s ease-in-out infinite", gradient: "gradient 6s linear infinite",
        rowIn: "rowIn .6s cubic-bezier(.2,.7,.2,1) both", ping2: "ping2 1.8s cubic-bezier(0,0,.2,1) infinite",
      },
    },
  },
  plugins: [],
};
