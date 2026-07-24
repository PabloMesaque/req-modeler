/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        sistema: "#7c3aed",
        tabela: "#2563eb",
        indicador: "#059669",
      },
    },
  },
  plugins: [],
};
