import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// 개발은 루트 경로, GitHub Pages 배포는 저장소 하위 경로를 사용한다.
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === "production" ? "/decimal-place-exchange/" : "/",
}));
