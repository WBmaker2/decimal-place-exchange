# 초등 학습자 UX 점검·개선 최종 보고서

- 실행일: 2026-08-31
- 모드: `full`
- 대상: `/Volumes/ External Drive 256G/Dev2/codex/decimal-place-exchange`
- 앱: React 19 + Vite + TypeScript 정적 교육용 웹앱
- 로컬 진입: `http://127.0.0.1:4178/decimal-place-exchange/`
- 최종 판정: **pass — 이번 로컬 학습자 UX 범위**
- 릴리스 판정: 이번 요청에서는 커밋·푸시·배포하지 않음

## 1. 범위와 안전 경계

주 학습자는 초등 3~4학년 준호, 인접 가드레일은 초등 1~2학년 민서로 두었다. 1·0.1·0.01 조각을 열 개씩 바꾸고, 자리값·같은 값의 다른 표기·소수의 크기를 근거와 연결하는 기존 학습 계약은 유지했다.

실제 아동 연구·교사 승인·VoiceOver 검증은 수행하지 않았다. VoiceOver/TTS/음성 기능은 범위에서 제외했으며, DOM 의미·키보드·초점·axe·reduced-motion만 확인했다. 서버 저장·로그인·분석·외부 요청·새 패키지도 추가하지 않았다.

Stage 0 preflight는 `ready`였다. 상세 capability와 runtime 상태는 [elementary-webapp-ux-bootstrap.md](./elementary-webapp-ux-bootstrap.md)에 남겼다. `ui-ux-pro-max`는 이 실행의 runtime preflight에서 filesystem-only로 판정되어 호출하지 않았고, 기존 [design-system/MASTER.md](../design-system/MASTER.md)를 시각 기준으로 재사용했다.

## 2. 기준선에서 확인한 문제

기준선 점수는 85/100이었다. 핵심 여정은 이미 완료됐지만 다음 P2 마찰이 있었다.

- 오답 힌트가 교사·개발자식 간접 문장이었다.
- 비교의 크기 선택과 근거 선택이 화면에서 분리되지 않았고 `0.7가 더 커요`처럼 문장이 어색했다.
- `궤짝` 용어와 조각 선택 전 disabled 자리 버튼의 순서 안내가 부족했다.
- 완료 기록의 `판단 보류`가 학생의 다음 행동보다 내부 상태처럼 읽혔다.

실제 보이는 화면·상태·문구의 장부는 [elementary-webapp-ux-audit.md](./elementary-webapp-ux-audit.md), 문구별 장부는 [elementary-webapp-ux-language-audit.md](./elementary-webapp-ux-language-audit.md)에 기록했다.

## 3. 적용한 개선

- 오답 피드백을 `<strong>힌트</strong>`와 직접적인 자리·조각 설명으로 바꿨다.
- `조각 궤짝`을 `조각 상자`로 통일하고, `조각 선택 → 자리 선택 → 값 카드 선택` 순서를 화면에 안내했다.
- 비교 단계에 `1. 더 큰 값을 골라요`/`1. 같은지 골라요`, `2. 근거(이유)를 골라요` 라벨을 추가했다.
- 비교 선택지를 `더 큰 값: 0.7`처럼 읽기 쉬운 형식으로 바꿨다.
- `판단 보류 — 아직 확실하지 않아요.`를 `다시 풀지 않고 다음으로 넘어갔어요.`로 바꿨다.
- `업데이트 내역`에 2026-08-31 어린이용 안내 개선 기록을 추가했다.
- 기존 `gi-pulse` 핵심 버튼과 reduced-motion 정적 대체를 유지했다.

### 시뮬레이션·이미지 결정

별도 Canvas/WebGL/게임 엔진은 **not-needed**로 판단했다. 현재 DOM/CSS가 조각·개수·자리·교환 전후 값·근거를 즉시 보여 주므로 새 엔진보다 학습 목표에 직접적이다. 결정 장부는 [elementary-webapp-ux-simulation-decision.md](./elementary-webapp-ux-simulation-decision.md), 테스트 N/A 사유는 [elementary-webapp-ux-simulation-test.md](./elementary-webapp-ux-simulation-test.md)다.

새 이미지도 생성하지 않았다. 기존 권리 장부 등록 자산 [decimal-exchange-counter.webp](../src/assets/generated/decimal-exchange-counter.webp)이 분위기와 학습 맥락을 충분히 보조하고, 사실·수치·정답은 계속 DOM에 둔다.

## 4. 최종 수용 결과

| 영역 | 점수 | 결과 |
| --- | ---: | --- |
| 학습 목표·과제 명료성 | 14/15 | 조각·자리·비교 행동이 직접 보임 |
| 언어적 가독성·인지부하 | 18/20 | 간접 표현을 정리하고 교과 핵심어는 보존 |
| 화면 구조·행동 위계 | 12/12 | 비교 두 묶음과 순서 라벨 확인 |
| 피드백·오류 회복 | 13/13 | 힌트·재시도·기록 전이 확인 |
| 시각적 가독성 | 9/10 | 320px는 안정적, 완료 기록 세로 밀도는 후속 |
| 키보드·의미·기본 접근성 | 10/10 | 키보드 E2E와 axe 통과 |
| 반응형 학습 흐름 | 9/10 | 320/375/1280px와 큰 글씨 통과 |
| 런타임 안정성 | 5/5 | console/page/request 오류 없음 |
| 자산 안전·맥락 적합성 | 5/5 | 기존 안전 자산 유지 |
| **합계** | **95/100** | P2 개선 후 |

최종 장부는 P0 0건, P1 0건, 열린 P2 0건, P3 후속 1건이다. 남은 P3는 320px 완료 기록의 긴 세로 길이와 복습 밀도이며, 핵심 takeaway·CTA를 가리지 않는다.

## 5. 검증 증거

| 검증 | 결과 |
| --- | --- |
| `npm run verify` | 성공: lint 오류 0(기존 경고 2), typecheck·파일 길이·build 성공, unit 158개, axe 6개, E2E 9개 |
| Impeccable detector | 결과 `[]` |
| 320/375/1280px 브라우저 흐름 | 입구 → 오답 회복 → 여섯 미션 → 기록 완료 성공 |
| 320px 큰 글씨 | `scrollWidth=320`, CTA가 화면 안에 있음 |
| reduced-motion | pulse `animationName=none`, 실선 윤곽과 `필수` 정적 안내 확인 |
| 키보드 | Tab/Enter/Space 조작 및 단계 제목 포커스 확인 |
| 자산·런타임 | 이미지 로드, console/page error와 failed request 없음 |
| 새로고침 경계 | 기록을 저장하지 않고 입구로 돌아감 |

브라우저 캡처는 `/private/tmp/decimal-ux-final-compose-320.png`, `/private/tmp/decimal-ux-final-compare-320.png`에 남겼다. Playwright CLI는 macOS 캐시 권한 오류로 실행되지 않아, 동일한 bundled Playwright API로 브라우저 증거를 확보했다. 공식 E2E는 저장소의 Playwright 설정으로 9/9 성공했다.

## 6. 학습자 관점 결론과 후속

학생이 마지막에 가져갈 문장은 “0.1 조각 열 개는 1 조각과 같은 값이고, 자리를 보고 소수로 써요.”다. 다음 행동은 완료 화면의 `다음에 해 볼 일`에서 “0.4와 0.40처럼 끝의 0이 있어도 값을 비교해 보기”로 이어진다.

후속으로는 실제 교사·학생에게 문구를 읽혀 보는 짧은 사용성 확인, Safari/인쇄 수동 확인, 완료 기록의 모바일 접기 구조를 검토하면 된다. 공개 배포는 이번 범위 밖이다.

현재 공개 HVC 참고 주소: [https://wbmaker2.github.io/decimal-place-exchange/](https://wbmaker2.github.io/decimal-place-exchange/)

이 공개 주소는 이번 로컬 변경을 아직 포함하지 않는 직전 배포 버전이다. 현재 개선본을 공개하려면 별도 승인 후 커밋·푸시·배포 게이트를 진행해야 한다.
