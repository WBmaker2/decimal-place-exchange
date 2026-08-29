/** src/assets/generated 아래 자산의 1:1 manifest. tests/release/assets.test.ts가 대응을 검사한다. */
export interface GeneratedAsset {
  readonly file: string;
  readonly created: string;
  readonly source: string;
  readonly usage: string;
}

export const ASSET_MANIFEST: readonly GeneratedAsset[] = [
  {
    file: "decimal-exchange-counter.webp",
    created: "2026-08-29",
    source:
      "scripts/assets/decimal-exchange-counter.svg(수작업 제작)을 scripts/build-counter-asset.mjs로 래스터화. Playwright Chromium 스크린샷 + sharp webp 인코딩. 외부 이미지 생성 서비스·핫링크 미사용.",
    usage: "입구 화면 상단의 교환 창구 일러스트",
  },
];
