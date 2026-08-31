# 초등 학습자 UX 점검·개선 계획

- 실행 모드: `full`
- 대상: `/Volumes/ External Drive 256G/Dev2/codex/decimal-place-exchange`
- 실행일: 2026-08-31
- 프레임워크: Vite + React 19 + TypeScript
- 진입 경로: `/decimal-place-exchange/` (로컬 `http://127.0.0.1:4178/decimal-place-exchange/`)
- 주 학습자: 초등 3~4학년, 인접 가드레일: 초등 1~2학년의 짧은 지시 이해와 320px 조작
- 학습 목표: 1, 0.1, 0.01 조각을 열 개씩 바꾸며 자리값, 같은 값의 다른 표기, 소수의 크기를 근거와 연결하기

## 확인한 규칙과 기존 결과

- Stage 0 preflight: `ready`. 결과는 [elementary-webapp-ux-bootstrap.md](./elementary-webapp-ux-bootstrap.md)에 보존한다.
- 저장소 내부 `AGENTS.md`와 `EDUCATION_DESIGN.md`는 없었다. 사용자 제공 규칙과 [design-system/MASTER.md](../design-system/MASTER.md)를 적용한다.
- 이전 전체 리디자인 계획·보고서·학습 계약·권리 장부·수용 체크리스트를 중복 작성하지 않고 입력 자료로 재사용한다.
- 기존 변경·공개 배포 상태는 보존한다. 이번 요청 범위에는 커밋·푸시·배포·HVC 등록을 포함하지 않는다.
- VoiceOver/TTS/음성 기능은 구현·검증 범위에서 제외한다. DOM 의미, 키보드, 포커스, 대비, reduced-motion은 별도 확인한다.

## 기준선 증거

브라우저에서 cold start → 오답 → 다시 해보기 → 여섯 미션 완료 → 기록/다음 학습 행동을 수행한다.

- 기준선 viewport: `320×800`, `375×812`, `1280×900`
- 추가 기준선: 키보드 `Tab`/`Enter`/`Space`, reduced-motion, 새로고침으로 메모리 기록이 사라지는 경계
- 확인할 증거: 제목·지시·버튼 이름, 실제 포커스와 스크롤, 빈 선택의 disabled 상태, 오답 회복, 완료 takeaway, 가로 넘침, 콘솔·실패 요청·자산 응답
- 초기 관찰: 핵심 경로는 완료되며 포커스·가로 넘침·콘솔 오류·실패 요청은 발견되지 않았다. 다만 오답 힌트에 교사/개발자식 문장이 노출되고, 비교 선택지의 두 묶음이 시각적으로 분리되지 않으며, `궤짝`·`판단 보류`·`0.7가` 같은 표현이 초등 3~4학년에게 불필요한 언어 부담을 만든다.

## 학생 패널과 언어 감사

1. 준호(초3~4)를 주 페르소나로 선택해 첫 행동, 지시 재진술, 버튼 결과 예측, 핵심 낱말 설명, 오답 회복을 관찰한다.
2. 민서(초1~2)를 인접 가드레일로 짧게 적용해 긴 문장·작은 조작·두 단계 선택이 멈춤을 만드는지 확인한다. 실제 학생 연구나 승인으로 표현하지 않는다.
3. `inventory_learner_text.py` 후보 수집 결과는 [elementary-webapp-ux-language-candidates.md](./elementary-webapp-ux-language-candidates.md)에 둔다. 후보 신호만으로 자동 치환하지 않고, 실제 렌더링 상태와 교과 정확성을 대조해 [elementary-webapp-ux-language-audit.md](./elementary-webapp-ux-language-audit.md)에 기록한다.

## 시뮬레이션 판정

- 초기 판정: `not-needed`
- 이유: 이 앱의 핵심 변수는 고른 조각 수·자리·표기이며, 기존 DOM/CSS가 선택 전후의 조각·개수·값을 즉시 보여 준다. 새 Canvas/WebGL/게임 엔진을 추가하는 것보다 현재의 결정적 선택·교환·비교 UI가 예측 → 조작 → 관찰 → 근거 설명 → 재시도/전이를 더 짧고 명확하게 전달한다.
- 장부: [elementary-webapp-ux-simulation-decision.md](./elementary-webapp-ux-simulation-decision.md)
- 구현 시뮬레이션 테스트: N/A 사유를 [elementary-webapp-ux-simulation-test.md](./elementary-webapp-ux-simulation-test.md)에 기록한다.

## 승인된 개선 범위

### P2 언어·지시

- 오답 근거를 학생에게 직접 말하는 짧은 힌트로 바꾸고, `함께 볼 근거`를 `힌트`로 명확히 한다.
- `궤짝`을 `조각 상자`로 바꾸고, 결과 기록의 `판단 보류`를 학생이 다음 행동을 이해할 수 있는 말로 바꾼다.
- `0.7가 더 커요`처럼 어색한 선택지 문장을 `더 큰 값: 0.7` 형식으로 바꾼다.
- 조각 배치 단계에 “조각을 먼저 고른 뒤 자리를 눌러요”를 추가해 disabled 버튼의 이유와 순서를 알려 준다.

### P2 구조·위계

- 크기/같음 선택과 근거 선택 사이에 화면에 보이는 단계 라벨을 추가한다. 기존 ARIA group 의미는 유지한다.
- 단계별 핵심 CTA의 `gi-pulse`와 reduced-motion 정적 대체는 유지하고, 새 장식 모션·엔진·이미지는 추가하지 않는다.

## 구현·검증 순서

1. 위 범위의 렌더링 문구·선택지·비교 그룹·조각 배치 안내에 대한 회귀 테스트를 먼저 추가한다(TDD).
2. 기존 React/CSS 구조 안에서 최소 수정한다. 한 파일 500줄 미만을 유지한다.
3. 실제 브라우저에서 같은 viewport·같은 시작 상태·같은 행동 순서로 주 경로와 자연스러운 오답 회복을 반복한다.
4. 320/375/1280px 가로 넘침·CTA 가림·긴 문구 줄바꿈, 키보드 포커스·Enter/Space, reduced-motion, 새로고침 경계를 재확인한다.
5. `npm run lint`, `npm run typecheck`, `npm run check:lines`, `npm run test:run`, `npm run test:a11y`, `npm run build`와 Playwright 브라우저 증거를 실행한다. VoiceOver는 실행하지 않는다.
6. 변경된 UI가 끝난 뒤 Impeccable detector를 한 번 실행하고, 최종 학생 패널·언어 감사·수용 점수·P0–P3 장부를 [elementary-webapp-ux-report.md](./elementary-webapp-ux-report.md)에 갱신한다.

## 범위 밖 및 미결

- 새 이미지 생성: 현재 조각 교환을 보조하는 권리 장부 등록 자산이 충분하며, 수치·정답을 이미지에 넣지 않으므로 `not-needed`.
- 서버 저장, 로그인, 분석, 외부 요청, 새 패키지, 프레임워크 마이그레이션: 변경하지 않는다.
- 이전 문서에 남은 교사·Safari·인쇄 수동 확인은 이번 브라우저·학생 패널 수용 게이트와 분리해 최종 보고서의 후속 확인으로 남긴다.

## 완료 기록

- TDD: 문구·그룹 라벨·비교 버튼·완료 상태 회귀 테스트를 먼저 실패시킨 뒤 구현하고 통과시켰다.
- 브라우저: 320/375/1280px 핵심 여정, 오답 회복, 새로고침 경계, 큰 글씨, reduced-motion, 키보드를 확인했다.
- 자동 게이트: `npm run verify` 성공, Impeccable detector 결과 `[]`.
- 최종 결과: P0/P1 0건, 열린 P2 0건, P3 후속 1건, 학습자 UX 점수 95/100. 상세 결과는 [elementary-webapp-ux-report.md](./elementary-webapp-ux-report.md)에 기록한다.
- 릴리스 경계: 이번 요청에서는 커밋·푸시·배포를 실행하지 않았다. 현재 공개 주소는 직전 배포 버전으로만 참고한다.
