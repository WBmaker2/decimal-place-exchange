import type { DecimalMission, ExchangeActionOption } from "../domain/types";

export interface ContentValidation {
  readonly ok: boolean;
  readonly errors: readonly string[];
}

const PLANNED_MISSION_IDS: readonly string[] = [
  "decimal-tenths-01",
  "decimal-one-02",
  "decimal-hundredths-03",
  "decimal-compare-04",
  "decimal-zero-05",
  "decimal-mixed-06",
];

// 어린이용 문구에 섞이면 안 되는 기술 토큰.
const FORBIDDEN_TECH_TOKENS: readonly string[] = ["NaN", "undefined", "null", "error", "Exception", "_"];

function isIntInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

/** 자릿수 규칙: 각 자리 0~9, 교환 직전 (0,10,0)만 예외적으로 허용한다. */
export function hasValidModelDigits(model: { readonly ones: number; readonly tenths: number; readonly hundredths: number }): boolean {
  const { ones, tenths, hundredths } = model;
  if (!isIntInRange(ones, 0, 9) || !isIntInRange(hundredths, 0, 9)) return false;
  if (tenths === 10) return ones === 0 && hundredths === 0;
  return isIntInRange(tenths, 0, 9);
}

function isChildFriendlyCopy(text: string): boolean {
  return !FORBIDDEN_TECH_TOKENS.some((token) => text.includes(token));
}

function acceptedReferencesValid(mission: DecimalMission, exchangeActions: readonly ExchangeActionOption[]): boolean {
  const choiceIds = new Set(mission.choices.map((choice) => choice.id));
  const actionIds = new Set(exchangeActions.map((option) => option.id));
  return mission.acceptedActionIds.every((acceptedId) => {
    if (acceptedId.startsWith("order:") || acceptedId.startsWith("equal-pair:")) {
      const refs = acceptedId.split(":")[1]?.split("/") ?? [];
      return refs.length > 0 && refs.every((ref) => choiceIds.has(ref));
    }
    return choiceIds.has(acceptedId) || actionIds.has(acceptedId);
  });
}

function hasAcceptablePath(mission: DecimalMission, exchangeActions: readonly ExchangeActionOption[]): boolean {
  const acceptableChoice = mission.choices.some((choice) => mission.expectedValues.includes(choice.hundredthsValue));
  const acceptableExchange = mission.acceptedActionIds.some((id) => exchangeActions.some((option) => option.id === id));
  const acceptableDerived = mission.acceptedActionIds.some((id) => id.startsWith("order:") || id.startsWith("equal-pair:"));
  return acceptableChoice || acceptableExchange || acceptableDerived;
}

/** 계획서 §7.2의 콘텐츠 검수기. 오류는 모아서 반환하고, 호출자가 빌드를 중단시킨다. */
export function validateContent(
  missions: readonly DecimalMission[],
  exchangeActions: readonly ExchangeActionOption[],
): ContentValidation {
  const errors: string[] = [];
  const fail = (message: string) => errors.push(message);

  if (missions.length !== 6) {
    fail(`미션은 정확히 6개여야 합니다. 현재: ${missions.length}개`);
  }

  const seenMissionIds = new Set<string>();
  let hasMultiSolution = false;
  let hasEquivalencePair = false;

  missions.forEach((mission, index) => {
    const label = `[${mission?.id ?? `index-${index}`}]`;

    if (seenMissionIds.has(mission.id)) fail(`${label} 미션 ID가 중복됩니다.`);
    seenMissionIds.add(mission.id);
    if (!PLANNED_MISSION_IDS.includes(mission.id)) fail(`${label} 계획에 없는 미션 ID입니다.`);

    if (mission.sourceNote.trim().length === 0) fail(`${label} sourceNote가 비어 있습니다.`);
    if (mission.misconceptionGuard.trim().length === 0) fail(`${label} misconceptionGuard가 비어 있습니다.`);
    if (mission.reviewStatus !== "pending" && mission.reviewStatus !== "approved") {
      fail(`${label} reviewStatus는 pending 또는 approved여야 합니다.`);
    }
    if (!isChildFriendlyCopy(`${mission.misconceptionGuard} ${mission.sourceNote}`)) {
      fail(`${label} 어린이용 문구에 기술 용어가 섞여 있습니다.`);
    }

    if (mission.starterModels.length === 0) fail(`${label} starterModels가 비어 있습니다.`);
    if (mission.originalDisplays.length !== mission.starterModels.length) {
      fail(`${label} originalDisplays는 starterModels와 같은 개수여야 합니다.`);
    }
    for (const display of mission.originalDisplays) {
      if (display.trim().length === 0) fail(`${label} 빈 원래 표기가 있습니다.`);
      if (!isChildFriendlyCopy(display)) fail(`${label} 원래 표기에 기술 용어가 있습니다.`);
    }
    for (const model of mission.starterModels) {
      if (!hasValidModelDigits(model)) {
        fail(`${label} 자릿수 규칙 위반: 교환 직전의 (0,10,0)만 10을 허용합니다. ${JSON.stringify(model)}`);
      }
      if (model.hundredthsValue !== model.ones * 100 + model.tenths * 10 + model.hundredths) {
        fail(`${label} hundredthsValue가 자릿수 합과 일치하지 않습니다: ${JSON.stringify(model)}`);
      }
    }

    if (mission.expectedValues.length === 0) fail(`${label} expectedValues가 비어 있습니다.`);
    for (const value of mission.expectedValues) {
      if (!isIntInRange(value, 0, 999)) fail(`${label} expectedValues는 0~999의 정수여야 합니다: ${String(value)}`);
    }
    const uniqueExpected = new Set(mission.expectedValues);
    if (uniqueExpected.size !== mission.expectedValues.length) hasEquivalencePair = true;
    if (mission.choices.length === 0) fail(`${label} 선택지가 비어 있습니다.`);
    const seenChoiceIds = new Set<string>();
    for (const choice of mission.choices) {
      if (seenChoiceIds.has(choice.id)) fail(`${label} 선택지 ID가 중복됩니다: ${choice.id}`);
      seenChoiceIds.add(choice.id);
      if (choice.display.trim().length === 0) fail(`${label} 빈 선택지 표시가 있습니다: ${choice.id}`);
      if (!isChildFriendlyCopy(choice.display)) fail(`${label} 선택지 문구에 기술 용어가 있습니다: ${choice.id}`);
      if (!isIntInRange(choice.hundredthsValue, 0, 999)) {
        fail(`${label} 선택지 값은 0~999의 정수여야 합니다: ${choice.id}`);
      }
    }

    if (mission.acceptedActionIds.length === 0) fail(`${label} acceptedActionIds가 비어 있습니다.`);
    if (mission.acceptedActionIds.length >= 2) hasMultiSolution = true;
    if (!acceptedReferencesValid(mission, exchangeActions)) {
      const dangling = mission.acceptedActionIds.filter((id) => {
        if (id.startsWith("order:") || id.startsWith("equal-pair:")) {
          return (id.split(":")[1]?.split("/") ?? []).some((ref) => !seenChoiceIds.has(ref));
        }
        return (
          !seenChoiceIds.has(id) && !exchangeActions.some((option) => option.id === id)
        );
      });
      fail(`${label} acceptedActionIds에 존재하지 않는 참조가 있습니다: ${dangling.join(", ")}`);
    }
    if (!hasAcceptablePath(mission, exchangeActions)) {
      fail(`${label} 승인된 풀이 경로가 하나도 없습니다.`);
    }
  });

  if (!hasMultiSolution) {
    fail("복수 해법(예: 0.7과 0.70 모두 인정, 복수 근거 선택)을 제공하는 미션이 없습니다.");
  }
  if (!hasEquivalencePair) {
    fail("같은 값 판단(예: 0.4와 0.40)을 다루는 미션이 없습니다.");
  }

  return { ok: errors.length === 0, errors };
}
