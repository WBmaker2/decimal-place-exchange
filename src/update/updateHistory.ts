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
