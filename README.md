# 소수 자리 교환소 (Decimal Place Exchange)

1, 0.1, 0.01 자리 조각을 **열 개씩 교환**하며 소수의 자릿값, 같은 값의 다른 표현, 크기 비교를 탐구하는 초등 3~4학년용 정적 수학 앱입니다. (5~6학년 복습용으로도 사용할 수 있어요.)

- 검수된 고정 미션 6개만 제공하며 런타임 무작위 생성이 없습니다.
- 학생 응답은 화면 메모리에만 있습니다. 서버, 로그인, 쿠키, localStorage, 외부 요청이 없습니다.
- 모든 판정은 부동소수점이 아닌 **정수 hundredths**(0~999)로 이루어집니다.

## 개발

```bash
npm install
npm run dev          # http://localhost:5173
```

## 검증

```bash
npm run lint         # ESLint
npm run typecheck    # tsc --noEmit
npm run test:run     # 단위·컴포넌트·개인정보 경계 테스트
npm run test:a11y    # 자동 접근성(axe) 테스트
npm run check:lines  # TS·TSX·CSS 500줄 미만 검사
npm run build        # 프로덕션 빌드 (base: /decimal-place-exchange/)
npm run test:e2e     # Playwright 시나리오 (preview 서버 사용)
npm run verify       # 위 전부
```

## 문서

- [구현 계획](./2026-08-28-decimal-place-exchange-implementation-plan.md)
- [교과 검수](./docs/content-review.md) — 사람 검수 상태와 기준
- [이미지 권리 장부](./docs/image-rights-ledger.md) — 생성 자산 추적
- [수용 체크리스트](./docs/qa/acceptance-checklist.md)
- [출시 증거](./docs/release-evidence.md) — 배포 URL과 공개 앱 검증 기록

## 배포

main에 푸시하면 GitHub Actions가 빌드해 GitHub Pages에 배포합니다:
https://wbmaker2.github.io/decimal-place-exchange/

라이브 URL 검증은 `node scripts/verify-live.mjs`로 재실행할 수 있습니다.

## 경계

- 새로고침하면 학생 응답이 사라집니다(의도된 동작이며 입구·결과 화면에 안내합니다).
- VoiceOver 수동 검증, 음성 안내, TTS는 범위에서 제외했습니다.
- 배포(GitHub Pages), HVC 등록은 로컬 검증 통과 후 **별도 출시 승인**으로만 진행합니다.
