import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextVitals,
  {
    rules: {
      // Aturan baru React 19 / eslint-config-next 16. Pola lama setState di
      // useEffect (memuat data, baca localStorage) berjalan benar; dirapikan
      // bertahap, jangan diubah sekaligus tanpa uji (lihat CATATAN.md).
      "react-hooks/set-state-in-effect": "warn",
    },
  },
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts", "playwright-report/**", "test-results/**"] },
];

export default config;
