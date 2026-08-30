# 소수 자리 교환소 리디자인 자산 기록

작성일: 2026-08-30
상태: 디자인 시스템 반영 완료, 기존 자산 유지·새 생성 보류
원칙: 원본 보존, 일반 개념 자산만 이미지 생성 후보, 사실·정체성·출처 자산은 자동 교체 금지

자산 안전 기준은 상위 Skill과 같은 디렉터리의 `/Users/kimhongnyeon/.codex/skills/education-webapp-redesign/references/asset-safety.md`를 읽어 적용했습니다. `$ui-ux-pro-max` 디자인 시스템을 확정한 뒤에도 기존 일러스트가 교환소 맥락·해상도·안전 기준을 충족해 새 이미지 생성은 수행하지 않습니다.

| 원본 | 화면·역할 | 판정 | 새 파일 | 이유 | 접근성 | 상태 | 롤백 |
|---|---|---|---|---|---|---|---|
| `src/assets/generated/decimal-exchange-counter.webp` | 입구 상단, 세 자리 상자와 조각을 보여 주는 일반 개념 일러스트. 1200×630 WebP | 생성 후보이지만 현재 유지 | 없음 | 텍스트·정답·로고가 없고 렌더 크기에 충분합니다. 입구 주제와 맞으며 즉시 교체할 품질 문제를 확인하지 않았습니다. | 정보성 개념 그림. 현재 alt: `밝은 교환 창구와 크기·무늬가 다른 조각을 담은 세 개의 자리 상자 그림` | 원본 유지, 생성 전 | `EntranceScreen.tsx`의 import를 현재 경로로 복원 |
| `scripts/assets/decimal-exchange-counter.svg` | 위 WebP의 수작업 원본/재생성 소스 | 원본 보존 | 없음 | 프로그램 SVG와 개념 자산의 역할이 분리되어 있으며 원본을 덮어쓰지 않아야 합니다. | 화면 직접 노출 없음 | 보존 | `scripts/build-counter-asset.mjs` 입력으로 유지 |
| `public/thumbnail.webp` | OG 이미지·HVC/갤러리 thumbnail. 1200×630 WebP | 유지. 새 thumbnail이 필요하면 사람 검토 | 없음 | 공개 카드용 자산이며 현재 입구 개념 그림과 대응합니다. 새 이미지 생성은 기존 공개 표시·권리 기록과 함께 검토해야 합니다. | `index.html`의 `og:image` 용도, 화면 alt 없음 | 유지 | `index.html`의 기존 URL로 복원 |
| `public/favicon.svg` | 브라우저 favicon·브랜드 식별 | 자동 교체 금지 | 없음 | 로고/마크 성격의 자산은 사실·정체성 자산으로 취급합니다. | 브라우저 보조 자산 | 유지 | `index.html` 기존 참조로 복원 |

## 사용처 확인

- `EntranceScreen.tsx`가 `src/assets/generated/decimal-exchange-counter.webp`를 import합니다.
- `index.html`이 `/favicon.svg`와 공개 `thumbnail.webp`를 참조합니다.
- CSS `url`, `srcset`, preload, 외부 이미지 핫링크는 현재 검색에서 확인되지 않았습니다.
- 자리 조각·교환 애니메이션은 React JSX와 CSS로 그려지며, 정확한 수량을 위해 생성 이미지로 대체하지 않습니다.

## 생성 후보를 실제로 진행할 때의 안전 계약

1. `$ui-ux-pro-max`가 확정한 화면 역할·비율·톤을 먼저 받습니다.
2. `$imagegen`의 built-in 경로를 사용하고, 대상 학년과 입구 학습 역할을 포함한 `illustration-story` 또는 `stylized-concept` 프롬프트를 기록합니다.
3. 이미지에는 읽을 수 있는 문장, 숫자 정답, 수치, 로고, 상표, 실제 기관·인물을 넣지 않습니다.
4. 원본을 덮어쓰지 않고 `decimal-exchange-counter-v2.webp`처럼 버전 파일을 만듭니다.
5. 생성 결과를 `view_image`로 확인하고, `src/assets/assetManifest.ts`, 이 문서, 권리 장부, import/HTML/CSS/fixture를 함께 갱신합니다.
6. 부적합하면 새 버전을 참조하지 않고 원본을 유지합니다. 모든 판단은 `human review required` 또는 확인 완료를 명시합니다.
