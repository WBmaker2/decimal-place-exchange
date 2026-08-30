# 소수 자리 교환소 전체 리디자인 계획

> 상태: **구현·검증 완료 (커밋·배포 전)**
>
> 2026-08-30 현재 프로젝트 규칙·초기 감사·디자인 시스템 검색·코드 리디자인·자동/브라우저 검증을 완료했습니다. 사용자가 `/Users/kimhongnyeon/.agents/skills/ui-ux-pro-max/SKILL.md`를 명시적으로 호출해 해당 Skill 전체 문서를 읽었고, Python 검색 결과를 제품 제약과 대조해 `design-system/MASTER.md`에 확정했습니다. 커밋·푸시·배포·HVC 등록은 별도 승인 전까지 하지 않습니다.

## 1. 요청과 목표

- 대상: 기존 Vite + React 19 + TypeScript 정적 교육용 앱 `소수 자리 교환소`.
- 사용자: 한국 초등 3~4학년 학생, 5~6학년 복습 사용자, 교실에서 안내하는 교사.
- 목표: 학습 콘텐츠와 판정 계약은 보존하면서, 입구 → 활동 → 피드백 → 결과의 전체 학습 여정을 제품 고유의 “열 개 교환” 메커니즘이 보이는 UI로 재구성합니다.
- 성공 기준: 학생이 현재 할 일, 선택 결과, 방금 확인한 자리값 근거, 다음 행동을 각 화면에서 바로 알아보고 마우스·터치·키보드로 여섯 미션을 완주할 수 있습니다.
- 변경하지 않을 범위: 미션 정답·교과 사실, 정수 hundredths 판정, reducer의 세션 보존 정책, 무서버·무로그인·무저장 경계, 현재 라우팅 구조, 인쇄 결과의 개인정보 제외, VoiceOver 제외 범위.
- 이번 작업에서 하지 않는 외부 행위: 커밋, 푸시, 릴리스, Pages 재배포, HVC 등록·동기화, 외부 서비스 연결.

## 2. 먼저 확인한 규칙과 기준

| 우선순위 | 경로/출처 | 확인 결과 | 적용 |
|---|---|---|---|
| 1 | 프로젝트/상위 `AGENTS.md` | 저장소와 확인한 상위 후보 경로에 파일 없음 | 대화로 제공된 AGENTS 규칙을 적용하고, 파일이 있다고 추측하지 않음 |
| 2 | `EDUCATION_DESIGN.md` | 프로젝트에 없음 | 별도 교과 디자인 규칙을 발명하지 않음 |
| 3 | `design-system/MASTER.md` | 2026-08-30 확정 작성. 검색 원본은 `design-system/default/MASTER.md`에 보존 | 교육용 Claymorphism/block-based 방향을 제품 제약에 맞게 조정한 현재 시각 기준 |
| 제품 사실 | `PRODUCT.md` | 2026-08-30 생성. 제품 목적·사용자·제약만 기록 | 시각 결정과 분리한 사실 권위로 사용 |
| 기존 계획 | `2026-08-28-decimal-place-exchange-implementation-plan.md` | 원래 구현 전 계획 문서. 현재 소스·출시 증거와 상태가 다름 | 학습 계약·타입·수용 기준은 참고하고, 현재 상태는 소스와 `docs/release-evidence.md`로 재확인 |
| 교과 | `docs/content-review.md` | 문서 상단은 승인, 미션 표의 상태 셀은 `pending`으로 남음 | 불일치를 열린 검토 항목으로 유지하고 콘텐츠를 임의 변경하지 않음 |
| 안전 | `docs/image-rights-ledger.md`, `docs/qa/acceptance-checklist.md` | 로컬 자산·수용·출시 경계 확인 | 원본 보존, 외부 핫링크 금지, 사람 검토와 자동 검증 분리 |
| 대화 규칙 | 사용자가 제공한 `AGENTS.md` 내용 | 존댓말·계획 선행·500줄 제한·업데이트 내역·gi-pulse·라이트 모드·VoiceOver 제외·맥락 이미지 생성 | 모든 후속 단계에 적용 |

읽은 시점: `2026-08-30T13:31:49+09:00` 전후. 하위 Skill별 실제 경로와 상태는 §11에 기록했습니다.

## 3. 현재 프로젝트 기준선

- 프레임워크: Next.js가 아니라 Vite + React 19 + TypeScript입니다.
- 패키지 매니저: `package-lock.json`이 있는 npm.
- 진입점: `src/main.tsx` → `src/app/App.tsx`.
- 상태: `src/app/sessionReducer.ts`의 `useReducer`; 응답은 현재 탭 메모리에만 존재합니다.
- 학습 단계: `INTRO` → `OBSERVE` → `PREDICT` → `EXCHANGE` → `WRITE` → `COMPARE` → `EQUIVALENCE` → `REPORT`.
- 고정 흐름 칸: `src/app/sessionReducer.ts`의 `FLOW_STATIONS` 7개. 미션은 6개이며 미션 2와 미션 6은 각각 여러 화면 행동을 가집니다.
- 핵심 컴포넌트: `src/features/decimal-exchange/EntranceScreen.tsx`, `ExchangeWorkbench.tsx`, `FeedbackPanel.tsx`, `stations/*`, `PlaceValueBoxes.tsx`, `NotationChoices.tsx`, `src/features/report/LearningReport.tsx`.
- 스타일: `src/styles/tokens.css`, 셸용 `src/styles/app.css`, 학습 화면용 `src/styles/learning.css`, `src/styles/motion.css`, 결과 인쇄용 `src/features/report/print.css`.
- 현재 자산: 입구 개념 일러스트 1개, favicon 1개, OG/갤러리 thumbnail 1개. 사용처와 판정은 `work/education-webapp-redesign-assets.md`에 따로 기록했습니다.
- 기존 `package.json`에 이미 lint, typecheck, test, axe, build, Playwright, 500줄 검사가 있으므로 새 의존성은 기본적으로 추가하지 않습니다.
- 시작 당시 `git status --short`는 비어 있었습니다. 현재 변경은 리디자인 소스, 테스트, 스타일, 제품/계획 문서이며 기존 자산과 외부 경계는 보존했습니다.

## 4. 학습자 여정과 상태 계약

```mermaid
flowchart LR
  A[입구] --> B[조각 관찰]
  B --> C[값 예측]
  C --> D[열 개 교환]
  D --> E[소수로 쓰기]
  E --> F[크기 비교]
  F --> G[같은 값 찾기]
  G --> H[교환 기록]
  X[오답 피드백] -->|다시 해보기| B
  X -->|기록에 남기기| B
```

보존할 계약:

- `src/domain/decimalModel.ts`만 정오·값 보존·비교를 판정합니다. 컴포넌트에서 정답 배열을 직접 읽지 않습니다.
- 0.1 열 개 → 1 한 개, 0.01 열 개 → 0.1 한 개의 값이 보존되어야 합니다.
- `0.4`와 `0.40`은 같은 값으로 인정하되, 화면에서는 두 원래 표기를 명시적으로 보여 주어야 합니다.
- 오답은 정답을 즉시 공개하지 않고 근거 확인과 한 번의 수정 기회를 제공합니다. 두 번째 시도 뒤에는 판단 보류를 정식 결과로 남깁니다.
- 뒤로 가기는 응답을 보존하고, 재시작은 확인 대화상자 뒤 메모리 상태만 초기화합니다.
- 단계 전환 시 새 제목으로 포커스와 스크롤을 옮기며, 제출 직후에는 피드백과 다음 행동으로 포커스가 끊기지 않아야 합니다.

## 5. 초기 감사에서 고정한 P1/P2

초기 감사 전문은 `work/education-webapp-redesign-audit.md`에 있습니다.

1. **P1 — `0.4`와 `0.40`이 화면에서 모두 `0.4`로 표시됨**: `formatDecimal(40)`이 trailing zero를 제거하므로 학습 목표의 차이가 사라집니다.
2. **P1 — 교환 전후 변화가 텍스트로만 표현됨**: `ExchangeStation`에는 10개 선택은 있지만 실제 전후 모형이나 자리 이동이 없습니다.
3. **P1 — 제출 후 포커스가 피드백으로 이어지지 않음**: 단계 제목 전환 포커스는 있으나 `FeedbackPanel` 교체 직후 안정적인 초점 대상이 없습니다.
4. **P1 — 입구·결과에서 행동과 학습 마무리가 늦거나 약함**: 긴 설명 뒤 시작 버튼, 결과에서 핵심 takeaway·다음 학습 행동 부족, 재시작 동선 중복.
5. **P2 — 순서 단계에서 먼저 고른 같은 값 짝이 사라짐**: pair 선택 후 order 단계에서 이전 선택을 기억해야 합니다.
6. **P2 — 실제 앱 셸에서 `ErrorBoundary` 연결 여부 확인 필요**: `src/app/ErrorBoundary.tsx`는 존재하지만 `src/main.tsx`에서 감싸지지 않았습니다.

브라우저·자동 증거:

- Assessment A/B를 독립 `gpt-5.6-luna` 에이전트로 수행했습니다. A는 설계 평가, B는 detector·브라우저 증거를 맡았습니다.
- detector CLI는 `node /Users/kimhongnyeon/.codex/skills/impeccable/scripts/detect.mjs --json src/app src/components src/features src/accessibility src/main.tsx` 1회 실행, exit 0, JSON finding 0건입니다.
- 브라우저는 `http://127.0.0.1:4173/`에서 입구부터 기록까지 확인했고, 콘솔 오류·경고·실패 요청은 0건이었습니다.
- detector overlay는 베이지 배경 1건을 표시했지만 `PRODUCT.md`와 `src/styles/tokens.css`가 밝은 교실용 라이트 모드를 명시하므로 false positive/의도된 제약으로 분리했습니다.
- 초기 320×800 기준선에서는 가로 넘침은 없었지만 자동 스크롤 뒤 핵심 제출 버튼이 y=736 부근에 내려가고 제목이 상단 밖에 놓였습니다. 구현 후 제목 `scroll-margin`, 모바일 진행 요약, CTA 우선순위를 보정했고 최종 320/375/768/1280 점검은 §10과 진행 보고서에 기록했습니다.

## 6. 리디자인 방향(설계 Skill 검색·제품 제약 대조 후 확정)

아래는 초기 감사와 제품 사실을 바탕으로 확정한 구현 요구사항입니다.

- “교환소” 은유는 입구 일러스트에만 머물지 않고, 활동 화면의 현재 자리 상자·교환 전/후 영역·결과 기록까지 같은 공간 문법으로 이어져야 합니다.
- 첫 뷰포트에서 현재 미션 제목, 한 문장의 지시, 지금 해야 할 행동, 진행 위치를 동시에 보여 주되 설명·보조 정보가 CTA를 밀어내지 않아야 합니다.
- `0.1`·`0.01` 조각은 크기·무늬·라벨과 자리 상자 위치를 함께 사용하고 색상만으로 의미를 전달하지 않습니다.
- 학생용 라이트 모드를 유지하고, 한 화면의 우선 행동은 하나로 명확하게 하며, 필요한 단계에만 `gi-pulse`를 사용합니다.
- 오답은 비난하지 않는 짧은 문장과 “다시 볼 근거”를 제공하고, 결과는 점수·순위 대신 핵심 개념 takeaway와 실제 기록을 우선합니다.
- 정보성 텍스트는 아동이 읽을 수 있는 문장으로 유지하되 교과 정확성·사람 검수 상태를 새로 만들어 말하지 않습니다.
- 시각적 장식은 조작과 학습 근거를 가리지 않으며, 모션은 상태 변화를 설명할 때만 사용합니다.

`$ui-ux-pro-max` 검색 결과는 `children math place-value light playful` design-system, `kids math learning` product, `Korean child-friendly readable sans` typography, `light elementary learning blue yellow` color, `step change focus not obscured` 및 `educational feedback error recovery` UX, `focus transitions responsive semantic buttons` React stack 검색으로 교차 확인했습니다. 교육용 스타일·색상은 채택하되 기업용 CTA 패턴, 외부 Google Fonts, 다크 모드는 제품 사실과 충돌해 제외했습니다. 최종 토큰과 컴포넌트 규칙은 `design-system/MASTER.md`에 기록했습니다.

## 7. 계획된 파일 변경 후보

### 앱 셸·상태·접근성

- `src/main.tsx`: 실제 런타임 `ErrorBoundary` 래핑 검토 및 필요한 최소 변경.
- `src/app/App.tsx`: 셸 위계, 진행/미션 상태 연결, 중복 재시작 동선, 제출·단계 전환 포커스 규칙.
- `src/app/sessionReducer.ts`: 기존 전이와 응답 계약을 보존하고 stale `GO_BACK` 처리 등 감사 중 확인된 안전성만 테스트로 고정한 뒤 필요한 경우 최소 수정.
- `src/components/ProgressSteps.tsx`: 단계 수와 미션 수가 섞여 보이지 않도록 현재 미션/단계 정보를 함께 이해시키는 표현 검토.
- `src/components/ActionButton.tsx`, `src/accessibility/AccessibilityToolbar.tsx`: CTA 우선순위·pressed/disabled 상태·접근성 이름을 디자인 시스템에 맞춤.
- `src/components/ModalDialog.tsx`, `UpdateHistory*`: 모달 포커스 복원·Escape·업데이트 내역 동선을 유지하며 시각 체계만 통합.

### 학습 화면·피드백·결과

- `src/features/decimal-exchange/EntranceScreen.tsx`: 시작 행동을 앞세우고 미션 세부 설명을 단계적으로 노출하는 구조 검토.
- `src/features/decimal-exchange/ExchangeWorkbench.tsx`: 현재 미션/현재 단계/다음 행동을 한 묶음으로 보여 주고 피드백 포커스 대상 추가.
- `src/features/decimal-exchange/PlaceValueBoxes.tsx`, `ExchangeStation.tsx`: 전후 상태가 실제로 보이고 10개 선택 진행이 명확한 교환 장면으로 개선.
- `src/features/decimal-exchange/NotationChoices.tsx`, `src/features/decimal-exchange/stations/CompareStation.tsx`: 원래 표기 문자열을 보존해 `0.4`와 `0.40`을 시각적으로 구별하고 선택 상태를 유지.
- `src/features/decimal-exchange/stations/OrderPairStation.tsx`: 고른 짝의 요약을 order 단계에서도 고정 표시.
- `src/features/decimal-exchange/FeedbackPanel.tsx`: 피드백 제목·근거·다음 행동의 초점/상태/문구 계층을 정리.
- `src/features/report/LearningReport.tsx`, `src/features/report/print.css`: takeaway, 미션별 근거, 다음 학습 행동을 추가하되 점수·순위·개인정보는 만들지 않음.
- `src/content/missions.ts`, `src/domain/types.ts`, `src/domain/decimalModel.ts`: 표시 문자열을 추가해야 할 경우 기존 값 판정과 분리하고 콘텐츠 승인 상태를 훼손하지 않음.

### 스타일·디자인 문서

- `design-system/MASTER.md`, `design-system/default/MASTER.md`: 확정된 제품 적용 기준과 검색 원본.
- 필요 시 `design-system/pages/decimal-place-exchange.md`: 학습 화면·결과 화면 예외만 분리.
- `src/styles/tokens.css`: 확정된 토큰만 반영.
- `src/styles/app.css`, `src/styles/learning.css`: 셸과 학습 화면을 기능별 CSS 파일로 분리해 각각 500줄 미만을 유지했습니다.
- `src/styles/motion.css`: `gi-pulse` 대상과 reduced-motion 정적 대체를 유지·검증.
- `src/update/updateHistory.ts`: 실제 변경 날짜와 짧은 개선 내역을 최신 항목으로 추가.

새 라이브러리·외부 폰트·외부 이미지 핫링크는 추가하지 않았습니다. 의존성 추가가 꼭 필요해지면 구현 전에 이유·번들·개인정보·롤백 영향을 별도 기록하고 승인을 요청합니다.

## 8. TDD 실행 순서(가용성 해소 후)

1. `$ui-ux-pro-max` 전체 문서를 읽고 Python 검색 결과를 검증한 뒤 `design-system/MASTER.md`에 기록합니다. **완료.**
2. 테스트를 먼저 추가/수정했습니다: `0.4/0.40` 원래 표기, 교환 전후 모형, 제출 후 포커스, 순서 짝 요약, 입구/결과 takeaway, ErrorBoundary 연결.
3. 실패를 확인한 뒤 기존 컴포넌트 구조 안에서 구현했습니다. `sessionReducer`, 콘텐츠, 판정 함수를 재사용했습니다.
4. 변경 묶음마다 lint/typecheck/관련 Vitest를 실행했고, 최종 전체 단위 테스트도 통과했습니다.
5. 기존 일반 개념 이미지를 유지했습니다. `references/asset-safety.md` 판정과 자산 기록을 갱신했으며 새 이미지는 생성하지 않았습니다.
6. `$impeccable` 최종 검수 기준으로 시각 스냅샷·소스·수용 기준을 점검하고 변경 대상 detector를 1회 실행했습니다. detector exit 0, finding 0건입니다.
7. 자동 검증과 브라우저 학습자 흐름 검증을 완료했습니다. 커밋·배포·HVC는 별도 승인 전에는 수행하지 않습니다.

## 9. 수용 기준

### 학습 기능

- [x] 여섯 미션의 콘텐츠·정답·복수 해법·판단 보류가 기존 계약과 동일합니다.
- [x] `0.4`와 `0.40`이 화면에서 각각 보이고, 판정은 동일한 integer hundredths 값으로 동작합니다.
- [x] 10개 조각 선택 전에는 교환 CTA가 비활성이고, 선택 후 교환 전/후 모형과 값 보존이 보입니다.
- [x] 오답 → 근거 → 한 번의 수정 → 다음 단계/판단 보류 흐름이 유지됩니다.
- [x] 순서 단계에서 고른 같은 값 짝이 다음 phase에서도 보입니다.
- [x] 결과 화면에 미션별 최초 판단·근거·수정 결과와 핵심 takeaway가 있고 점수·순위는 없습니다.

### 반응형·접근성·모션

- [x] 320×568, 375×812, 768×1024, 1280×800에서 가로 스크롤이 없습니다.
- [ ] 200% 글자 확대에서 CTA·조각·카드·결과에 도달할 수 있습니다. (별도 브라우저 확대 수동 확인 대기)
- [x] 키보드만으로 시작 → 조각 선택 → 교환 → 표기 → 비교 → 결과를 완료할 수 있습니다.
- [x] 제출 후 피드백 또는 다음 행동으로 포커스가 이동하고, 단계 전환 때 새 제목이 포커스됩니다.
- [x] 선택 상태는 `aria-pressed`와 텍스트/형태로도 전달되며 색상 하나에 의존하지 않습니다.
- [x] 중요한 단계 CTA에만 `gi-pulse`를 사용하고 `prefers-reduced-motion`과 앱 토글에서 정적 “필수” 강조로 대체됩니다.
- [ ] VoiceOver 구현·검증은 수행하지 않으며 완료 증거로 보고하지 않습니다.
- [x] 앱은 밝은 라이트 모드이고 `prefers-color-scheme: dark` 기반 테마를 추가하지 않습니다.

### 안전·품질

- [x] ErrorBoundary가 실제 진입점에서 연결되고 어린이용 복구 문구만 보여 줍니다.
- [x] 서버·로그인·쿠키·localStorage·sessionStorage·IndexedDB·외부 요청이 없습니다.
- [x] 이미지 원본·권리 장부·manifest·참조가 일치하고 생성 자산에 텍스트·정답·로고·사실 수치가 없습니다.
- [x] 업데이트 내역 버튼이 모든 단계에서 열리고 실제 수정 날짜와 내역을 기록합니다.
- [x] TS/TSX/CSS 파일이 500줄 미만입니다.
- [x] 320/375/768/1280px 브라우저 점검에서 콘솔·페이지 오류·실패 요청이 없고 입구 이미지가 로드되었습니다.

## 10. 검증 명령과 예상 증거

실제 구현 뒤 `package.json`의 명령만 실행합니다.

```text
npm run lint
npm run typecheck
npm run check:lines
npm run test:run
npm run test:a11y
npm run build
npm run test:e2e
npm run verify
git diff --check
```

자동 결과에는 명령·종료 코드·핵심 출력·실행 시점을 기록합니다. 자동 axe 통과를 실제 보조공학 승인으로 표현하지 않습니다.

브라우저 수동 경로:

1. `page.goto('./')`로 Pages 하위 경로를 존중해 입구에 진입합니다.
2. 시작 → 6개 미션 → 오답/수정 → 기록 → 재시작 확인 흐름을 실제로 따라갑니다.
3. 320/375/768/1280px의 세로 계층, CTA 도달성, `scrollWidth`, 이미지 로딩, 콘솔·페이지 오류·실패 요청을 확인합니다.
4. 키보드 Tab/Shift+Tab/Enter/Space, `:focus-visible`, 제출/오답/결과 포커스와 스크롤을 별도로 기록합니다.
5. OS `prefers-reduced-motion`과 앱 토글, 라이트 모드, 인쇄 미리보기를 별도로 확인합니다.
6. VoiceOver는 실행하지 않습니다. 교과 문구·자산 맥락·실제 태블릿 가독성은 사람 검토 대기 항목으로 분리합니다.

## 11. Skill 가용성 및 실행 기록

| 역할 | 런타임 상태 | 실제 `SKILL.md` 경로 | 읽은 내용/시점 |
|---|---|---|---|
| 상위 오케스트레이터 | available, 사용 중 | `/Users/kimhongnyeon/.codex/skills/education-webapp-redesign/SKILL.md` | 전체 지침을 읽고 2026-08-30 실행 |
| 검수자 | available | `/Users/kimhongnyeon/.codex/skills/impeccable/SKILL.md` 및 동일한 `/Users/kimhongnyeon/.agents/skills/impeccable/SKILL.md` | 전체 문서와 `reference/init.md`, `new-work.md`, `critique.md`, `audit.md`를 읽음. A/B 독립 평가 실행 |
| 디자인 시스템 설계자 | **available, 사용자 명시 호출로 사용 중** | `/Users/kimhongnyeon/.agents/skills/ui-ux-pro-max/SKILL.md` | 739줄 전체를 2026-08-30에 읽음. Python 3.14.7 확인, design-system 1회 + off-topic 재검색 1회, typography/color/ux 2회씩, product/react 보완 검색. 결과를 `design-system/MASTER.md`에 제품 제약과 함께 기록 |
| 기존 코드 구현자 | available, 적용 완료 | `/Users/kimhongnyeon/.codex/skills/redesign-existing-projects/SKILL.md` 및 동일한 `/Users/kimhongnyeon/.agents/skills/redesign-existing-projects/SKILL.md` | 전체 문서를 읽고 기존 구조·콘텐츠·판정 계약 위에 리디자인 구현 |
| Asset Designer | available, 미사용 | `/Users/kimhongnyeon/.codex/skills/.system/imagegen/SKILL.md` 및 `/Users/kimhongnyeon/.codex/skills/imagegen/SKILL.md` | 두 런타임 문서와 `education-webapp-redesign/references/asset-safety.md` 전체를 읽음. 기존 자산이 적합해 생성하지 않음 |

Impeccable Assessment A/B는 현재 세션에서 subagent 도구가 제공되어 `gpt-5.6-luna` 두 개로 병렬 실행했습니다. `$ui-ux-pro-max`는 사용자가 정확한 파일 경로로 명시 호출해 전체 문서를 읽고 검색을 수행했습니다. 기존 `design-system/default/MASTER.md`는 첫 검색의 기술 제품 결과를 보존하는 원본이며, 제품 적용 기준은 루트 `design-system/MASTER.md`입니다.

## 12. 자산·롤백 계획

- 기존 자산을 삭제하거나 덮어쓰지 않습니다.
- 새 일반 개념 자산이 승인되면 `decimal-exchange-counter-v2.webp`처럼 의미 있는 버전 이름으로 저장하고, `src/assets/assetManifest.ts`, 권리 장부, 모든 import/HTML/CSS/테스트 참조를 함께 갱신합니다.
- 생성 결과가 글자·정답·수치·로고·사실 자료처럼 보이면 폐기합니다.
- 자산 변경 실패 시 참조만 원본 `decimal-exchange-counter.webp`로 되돌릴 수 있도록 원본 경로를 기록합니다.
- 코드 리디자인 실패 시 변경 묶음의 테스트·import·스타일을 함께 되돌리고, 기존 reducer·콘텐츠·자산은 건드리지 않습니다. destructive `git reset`은 사용하지 않습니다.

## 13. 현재 진행 지점

완료: 프로젝트 규칙 확인, 제품 사실 기록, 초기 감사, 자산 감사, 계획 작성, `$ui-ux-pro-max` 검색·디자인 시스템 확정, 테스트 선행, 코드 리디자인, 업데이트 내역 반영, `$impeccable` 최종 detector/시각 검수, 자동·브라우저 검증.

보류: 200% 브라우저 확대 수동 확인, 인쇄 미리보기, VoiceOver는 제품 범위에서 제외합니다. `npm run verify`는 기본 E2E 포트 4173이 다른 로컬 앱에 점유되어 있어 실행하지 않았고, 동일 테스트를 포트 4177·Chromium `--no-sandbox` 임시 설정으로 9/9 통과시켰습니다. 커밋·푸시·배포·HVC 등록은 별도 승인 전까지 하지 않습니다.
