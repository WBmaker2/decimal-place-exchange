import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ASSET_MANIFEST } from "../../src/assets/assetManifest";

const GENERATED_DIR = join(process.cwd(), "src/assets/generated");
const LEDGER = readFileSync(join(process.cwd(), "docs/image-rights-ledger.md"), "utf8");

describe("생성 자산 manifest", () => {
  it("manifest와 src/assets/generated 파일이 1:1로 대응한다", () => {
    const files = readdirSync(GENERATED_DIR).filter((name) => !name.startsWith("."));
    expect(new Set(files)).toEqual(new Set(ASSET_MANIFEST.map((asset) => asset.file)));
  });

  it("모든 manifest 항목은 실제 파일로 존재하고 권리 장부에 기록되어 있다", () => {
    for (const asset of ASSET_MANIFEST) {
      const path = join(GENERATED_DIR, asset.file);
      expect(statSync(path).size).toBeGreaterThan(1024);
      expect(LEDGER).toContain(asset.file);
      expect(asset.usage.trim().length).toBeGreaterThan(0);
      expect(asset.source.trim().length).toBeGreaterThan(0);
      expect(asset.created).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("웹 자산은 webp 형식이다(매직 바이트 검사)", () => {
    for (const asset of ASSET_MANIFEST) {
      const bytes = readFileSync(join(GENERATED_DIR, asset.file));
      expect(bytes.subarray(0, 4).toString("latin1")).toBe("RIFF");
      expect(bytes.subarray(8, 12).toString("latin1")).toBe("WEBP");
    }
  });

  it("이미지 자산 안에는 글자 정답 정보를 넣지 않는다(제작 규칙이 장부에 명시되어 있다)", () => {
    expect(LEDGER).toContain("이미지 안에 숫자 정답, 글자, 색상만으로 전달되는 정보를 넣지 않는다");
  });
});

describe("모션 규칙", () => {
  const motionCss = readFileSync(join(process.cwd(), "src/styles/motion.css"), "utf8");
  const reduceBlock = motionCss.slice(motionCss.indexOf("@media (prefers-reduced-motion: reduce)"));

  it("gi-pulse는 축소 모션에서 animation none과 필수 배지로 대체된다", () => {
    expect(reduceBlock).toContain(".gi-pulse");
    expect(reduceBlock).toMatch(/animation:\s*none/);
    expect(reduceBlock).toContain("필수");
  });

  it("gi-pulse(pulse 속성)는 두 필수 버튼 화면에서만 쓴다", () => {
    const files = readdirSync(join(process.cwd(), "src/features/decimal-exchange"), { recursive: true })
      .map(String)
      .filter((name) => name.endsWith(".tsx") && !name.endsWith(".test.tsx"));
    const pulseFiles = files.filter((name) =>
      readFileSync(join(process.cwd(), "src/features/decimal-exchange", name), "utf8").match(/\bpulse\b/),
    );
    expect(new Set(pulseFiles.map((name) => name.split(/[\\/]/).pop()))).toEqual(
      new Set(["ExchangeStation.tsx", "CompareStation.tsx"]),
    );
  });
});
