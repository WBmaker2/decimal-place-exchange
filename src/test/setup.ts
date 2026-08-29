import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";

// vitest globals:false 환경에서는 RTL의 자동 cleanup이 등록되지 않으므로 직접 등록한다.
afterEach(() => {
  cleanup();
});
