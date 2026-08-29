import type { DecimalMission } from "../../domain/types";

/** 판정 evidenceKeys → 어린이용 문장. 피드백 패널과 교환 기록이 함께 쓴다. */
export const EVIDENCE_TEXT: Readonly<Record<string, string>> = {
  "조각과-값-일치": "자리 조각 개수와 값이 딱 맞아요.",
  "자리-조각-다시-세기": "자리 상자의 조각을 하나씩 다시 세어 보세요.",
  "열-개-고르기": "조각을 정확히 열 개 골랐는지 다시 보세요.",
  "열-개-교환": "0.1 조각 열 개를 1 한 개로 바꿨어요.",
  "값-보존": "교환을 해도 전체 값은 그대로예요.",
  "조각-배치-일치": "조각을 알맞은 자리 상자에 넣었어요.",
  "표기-일치": "조각과 소수 표기가 서로 맞아요.",
  "표기-다시-고르기": "조각 값을 소수로 다시 읽어 보세요.",
  "조각-배치-다시-확인": "조각이 놓인 자리 상자를 다시 확인해 보세요.",
  "자리-상자-확인": "조각을 넣은 자리 상자를 다시 보세요.",
  "자리-근거-확인": "자리를 바탕으로 한 근거를 골랐어요.",
  "백분의-하나-값-비교": "두 값을 0.01 조각 개수로 바꿔 비교해 보세요.",
  "같은-값-짝": "같은 값을 가진 두 카드를 찾았어요.",
  "같은-값-다시-찾기": "값이 같은 두 장을 다시 찾아 보세요.",
  "백분의-하나-값-순서": "0.01 조각 개수가 작은 것부터 차례로 놓였어요.",
  "순서-다시-세기": "작은 값부터 다시 눌러 보세요.",
  "다시-확인": "다시 한번 확인해 보세요.",
};

export function evidenceText(key: string, mission: DecimalMission): string {
  if (key.startsWith("hundredths-")) {
    return `0.01 조각으로 바꿔 세면 ${key.slice("hundredths-".length)}개예요.`;
  }
  if (Object.prototype.hasOwnProperty.call(EVIDENCE_TEXT, key)) {
    return EVIDENCE_TEXT[key];
  }
  const choice = mission.choices.find((item) => item.id === key);
  return choice ? choice.display : "활동 기록을 남겼어요.";
}
