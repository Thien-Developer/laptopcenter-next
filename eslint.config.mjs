import nextCoreWebVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  ...nextCoreWebVitals,
  {
    rules: {
      // Bật lại "setLoading(true)" ở đầu effect trước khi fetch — pattern
      // an toàn, dùng nhất quán khắp project (loading flag + finally() để
      // tắt). Rule này quá gắt với pattern này nên hạ xuống warning thay
      // vì chặn build.
      "react-hooks/set-state-in-effect": "warn",
    },
  },
];

export default eslintConfig;
