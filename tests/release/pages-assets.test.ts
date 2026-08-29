import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const dist = join(process.cwd(), "dist");

describe("GitHub Pages 빌드 자산", () => {
  it("dist가 있으면 index.html이 하위 경로 base(/decimal-place-exchange/)로 빌드되어 있다", () => {
    if (!existsSync(join(dist, "index.html"))) {
      throw new Error("dist/index.html이 없습니다. 먼저 npm run build를 실행하세요.");
    }
    const html = readFileSync(join(dist, "index.html"), "utf8");
    expect(html).toContain('lang="ko"');
    expect(html).toContain("소수 자리 교환소");
    expect(html).toMatch(/src="\/decimal-place-exchange\/assets\/[^"]+\.js"/);
    expect(html).not.toMatch(/src="\/assets\//);
  });

  it("해시 자산과 favicon이 존재하고 참조된다", () => {
    if (!existsSync(join(dist, "index.html"))) {
      throw new Error("dist/index.html이 없습니다. 먼저 npm run build를 실행하세요.");
    }
    const html = readFileSync(join(dist, "index.html"), "utf8");
    expect(html).toMatch(/href="\/decimal-place-exchange\/favicon\.svg"/);
    const assetsDir = join(dist, "assets");
    expect(readdirSync(assetsDir).some((name) => name.endsWith(".js"))).toBe(true);
    expect(readdirSync(assetsDir).some((name) => name.endsWith(".webp"))).toBe(true);
    expect(existsSync(join(dist, "favicon.svg"))).toBe(true);
  });
});
