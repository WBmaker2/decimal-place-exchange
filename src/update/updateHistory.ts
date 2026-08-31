export interface UpdateEntry {
  readonly date: string;
  readonly title: string;
  readonly details: readonly string[];
}

/**
 * 앱 수정 내역(계획 §10). 실제 수정이 있을 때마다 최신 날짜를 맨 앞에 추가한다.
 */
export const UPDATE_HISTORY: readonly UpdateEntry[] = [
  {
    date: "2026-08-31",
    title: "어린이용 안내 다듬기",
    details: [
      "오답 힌트를 짧고 직접적인 말로 바꾸고, 조각 상자와 비교 선택의 순서를 더 쉽게 찾도록 했어요.",
      "비교 단계에 크기·근거 라벨을 보이고, 소수로 쓰기 단계의 조각 배치 순서를 안내해요.",
    ],
  },
  {
    date: "2026-08-30",
    title: "학습 화면 전체 리디자인",
    details: [
      "미션 진행, 자리 조각, 교환 전·후 장면을 한눈에 살펴보도록 화면을 다시 구성했어요.",
      "0.4와 0.40의 표기를 보존하고, 피드백 초점과 오늘의 핵심 개념을 강화했어요.",
    ],
  },
  {
    date: "2026-08-29",
    title: "첫 공개 배포",
    details: [
      "교실에서 바로 쓸 수 있게 웹 주소가 생겼어요.",
      "375px 화면에서도 여섯 미션을 모두 마칠 수 있는지 확인했어요.",
    ],
  },
  {
    date: "2026-08-29",
    title: "앱 첫 구현",
    details: ["여섯 개 미션과 학습 화면을 만들었어요.", "마우스·터치·키보드로 똑같이 쓸 수 있어요."],
  },
  {
    date: "2026-08-28",
    title: "구현 계획 확정",
    details: ["소수 자리 교환소의 학습 목표와 미션 구성을 정했어요."],
  },
];
