# 이미지 권리 장부 (image-rights-ledger)

이 앱의 생성 이미지 자산은 외부 핫링크나 미확인 소스를 사용하지 않는다. `src/assets/generated/` 아래의 모든 파일은 이 장부에 1:1로 기록되며, `tests/release/assets.test.ts`가 장부·manifest·실제 파일의 대응을 검사한다.

기록 규칙:

- 자산을 추가할 때 프롬프트(또는 제작 소스), 생성 방식, 생성일, 파일명, 사용 위치를 반드시 함께 적는다.
- 이미지 안에 숫자 정답, 글자, 색상만으로 전달되는 정보를 넣지 않는다.
- 장부에 없는 자산은 빌드에 포함하지 않는다.

| 파일명 | 생성 방식·소스 | 생성일 | 사용 위치 | 프롬프트 / 제작 메모 |
|---|---|---|---|---|
| `decimal-exchange-counter.webp` | 수작업 SVG → Playwright Chromium 래스터화 → sharp webp 인코딩(`scripts/build-counter-asset.mjs`). 외부 생성 서비스 미사용 | 2026-08-29 | 입구 화면 상단 일러스트 | "밝은 교환 창구와 세 개의 세로 자리 상자(1·0.1·0.01), 크기와 무늬가 다른 조각들, 글자·숫자 없음" — 소스: `scripts/assets/decimal-exchange-counter.svg` |
