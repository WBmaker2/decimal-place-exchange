# 학습자 문구 감사 장부

- 실행일: 2026-08-31
- 대상 학년: 초등 3~4학년, 초1~2 민서 가드레일
- 기준선: 실제 렌더링 `320×800`, `375×812`, `1280×900`에서 입구·핵심 단계·오답·완료를 확인함
- 후보 수집: [elementary-webapp-ux-language-candidates.md](./elementary-webapp-ux-language-candidates.md) (`triage only`)
- 원칙: `자리값`, `십분의 일`, `백분의 일`, 수치와 정답 조건은 보존하고, 행동·힌트·상태를 학생에게 직접 말하는 표현으로 바꾼다.

## 감사 결과

| issue-id | screen/state | surface | source/evidence | target grade | before | difficulty signals | after | learning intent preserved | curriculum terms/facts | comprehension probe | visual link | verification state | status |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| EDU-LANG-001 | 미션 1 오답 | hint/feedback | `src/content/missions.ts`, `.feedback-guard` / 320px 오답 화면 | 3–4 | `0.07(백분의 일 일곱 개)과 0.7을 혼동하지 않도록, 조각이 놓인 자리 상자 위치를 함께 확인하게 한다.` | technical-or-internal, long-or-dense, ambiguous-reference, missing-recovery | `0.07은 백분의 일 조각 7개이고, 0.7은 십분의 일 조각 7개예요. 자리 상자와 조각 개수를 다시 확인해 보세요.` | yes | confirmed; 자리·수치 보존 | 재진술: 자리 상자와 조각 개수를 다시 본다. 회복 행동: 다시 해보기를 찾는다. | none | confirmed in browser + unit | fixed |
| EDU-LANG-002 | 소수로 쓰기 입구/조작 | instruction, aria, empty | `stationCopy.ts`, `ComposeStation.tsx` / 320px 실제 조각 배치 화면 | 3–4 | `궤짝 속 조각`, `조각 궤짝`, `궤짝을 모두 비웠어요!` | abstract-or-formal, inconsistent-label | 화면 그룹·라벨·빈 상태를 `조각 상자`, `조각 상자를 모두 비웠어요.`로 통일 | yes | confirmed; 조각 개수·자리 조건 보존 | `조각 상자`라는 그룹 이름과 빈 상태를 DOM·화면에서 확인했다. | none | confirmed in browser + unit | fixed |
| EDU-LANG-003 | 완료 기록 | feedback/completion | `LearningReport.tsx` `outcomeText` / 320px 기록 화면 | 3–4 | `판단 보류 — 아직 확실하지 않아요.` | technical-or-internal, abstract-or-formal, missing-recovery | `다시 풀지 않고 다음으로 넘어갔어요.` | yes | confirmed; 응답을 수정하지 않았다는 기록 보존 | 결과 예측: 다시 풀지 않고 넘어간 상태임을 읽는다. | none | confirmed in browser + unit | fixed |
| EDU-LANG-004 | 크기 비교 선택 | choice/button | `CompareStation.tsx` / 320px 비교 단계 버튼 | 3–4 | `0.7가 더 커요`, `0.65가 더 커요` | inconsistent-label, abstract-or-formal | `더 큰 값: 0.7`, `더 큰 값: 0.65` | yes | confirmed; greater/less 판정 의미 보존 | 버튼 결과 예측: 선택한 값이 “더 큰 값”으로 기록됨을 안다. | EDU-UX-002 | confirmed in browser + unit | fixed |
| EDU-LANG-005 | 소수로 쓰기 입력 전 | instruction/empty | `.station-prompt`, `.place-targets` / 320px 선택 전 disabled 상태 | 3–4, 1–2 guardrail | `궤짝 속 조각을 알맞은 자리 상자에 넣고, 값을 카드로 고르세요.` | multiple-actions, ambiguous-reference, missing-recovery | `먼저 조각을 골라 0.1 또는 0.01 자리에 놓고, 마지막에 값을 골라요.` + `조각을 먼저 고른 뒤, 놓을 자리를 눌러요.` | yes | confirmed; 순서·자리·표기 선택 보존 | 지시 재진술: 조각 선택 → 자리 선택 → 값 카드 선택 순서를 실행한다. | EDU-UX-003 | confirmed in browser + E2E | fixed |
| EDU-LANG-006 | 정상·오답·완료 전체 | button/status | 브라우저 상태 수집 + `evidenceCopy.ts` | 3–4 | `답 확인하기`, `다음 단계로`, `값 비교 확인` | inconsistent-label 검토 | 비교 영역에 `1. 더 큰 값을 골라요`/`1. 같은지 골라요`, `2. 근거(이유)를 골라요`를 함께 보여 준다. | yes | confirmed; 제출/전이 동작 보존 | 결과 예측: 답 확인은 판정, 다음 단계는 전이로 구분한다. | EDU-UX-002 | confirmed in browser + E2E | fixed |

## 유지한 문구

- `처음에는 틀렸어요`는 첫 판단을 기록하는 학습 목적이 있고 비난 문장으로 확장되지 않아 유지한다.
- `자리값`과 `십분의 일 자리`, `백분의 일 자리`는 교과 핵심어이므로 삭제하지 않는다. 숫자와 조각 모형을 함께 제시한다.
- `기록 보기`, `다시 해보기`, `인쇄하기`는 실제 동작과 일치하므로 유지한다.

## 상태별 확인 목록

- entry/instruction: 입구의 학습 목표·첫 행동, 각 단계 `지금 할 일`
- input/choice: 선택 카드, 조각 선택, 자리 놓기, 비교·근거 선택
- empty: 선택 전 disabled 답 확인/교환 버튼과 조각 배치 순서 안내
- correct: 근거·값 보존·다음 단계
- incorrect: 힌트·다시 해보기·기록에 남기기
- completion/next-learning-action: 핵심 3가지와 `다음에 해 볼 일`
- aria/alt: 버튼 이름, group 이름, 교환 그림 alt를 DOM 검사에서 별도 확인

이번 장부의 `confirmed`는 같은 시작 상태의 320px 브라우저·단위/E2E에서 확인한 결과이며, 실제 아동 연구나 교사 승인을 뜻하지 않는다. 자동 후보 수집 결과만으로 학년 적합성을 인증하지 않는다.
