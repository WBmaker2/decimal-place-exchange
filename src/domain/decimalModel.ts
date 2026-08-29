import type {
  Comparison,
  DecimalEvaluation,
  DecimalMission,
  DecimalModel,
  ExchangeAction,
  LearnerResponse,
} from "./types";

/** 정규화 전 조각 상태. 교환 직전 (0,10,0) 같은 열 개 상태를 표현할 수 있다. */
export interface PlaceParts {
  readonly ones: number;
  readonly tenths: number;
  readonly hundredths: number;
}

export interface ExchangeResult {
  readonly before: PlaceParts;
  readonly after: PlaceParts;
  readonly beforeValue: number;
  readonly afterValue: number;
  readonly preserved: boolean;
}

export function partsHundredthsValue(parts: PlaceParts): number {
  return parts.ones * 100 + parts.tenths * 10 + parts.hundredths;
}

function assertIntegerParts(parts: PlaceParts, label: string): void {
  for (const key of ["ones", "tenths", "hundredths"] as const) {
    const value = parts[key];
    if (!Number.isInteger(value) || value < 0) {
      throw new RangeError(`${label}의 ${key}는 0 이상의 정수여야 합니다.`);
    }
  }
}

/**
 * 자릿수 규칙(계획 §4.1): 교환 뒤 각 자릿수는 0~9이고,
 * 교환 직전의 (0,10,0)만 열 개 상태로 허용된다.
 */
export function normalizeModel(parts: PlaceParts): DecimalModel {
  assertIntegerParts(parts, "모형");
  const { ones, tenths, hundredths } = parts;
  if (tenths === 10) {
    if (ones !== 0 || hundredths !== 0) {
      throw new RangeError("교환 직전의 (0,10,0)만 자리 조각 10개 상태로 허용됩니다.");
    }
  } else if (tenths > 9 || ones > 9 || hundredths > 9) {
    throw new RangeError("각 자릿수는 0~9여야 합니다.");
  }
  return { ones, tenths, hundredths, hundredthsValue: partsHundredthsValue(parts) };
}

/**
 * 소수 표기를 0~999의 integer hundredths로 정규화한다.
 * 모형 범위가 0~9.99이므로 정수부는 한 자리, 소수부는 둘까지 허용한다.
 * 0.4와 0.40은 모두 40이 된다. 잘못된 입력은 null.
 */
export function parseDecimal(input: string): number | null {
  if (!/^[0-9]$/.test(input)) {
    const match = /^([0-9])\.([0-9])([0-9])?$/.exec(input);
    if (!match) return null;
    const tenths = Number(match[2]);
    const hundredths = match[3] === undefined ? 0 : Number(match[3]);
    return Number(match[1]) * 100 + tenths * 10 + hundredths;
  }
  return Number(input) * 100;
}

function exchangeParts(parts: PlaceParts, from: "tenths" | "hundredths"): ExchangeResult {
  assertIntegerParts(parts, "조각 상태");
  const source = parts[from];
  if (source < 10) {
    throw new RangeError("바꿀 조각이 열 개보다 적습니다.");
  }
  const after: PlaceParts =
    from === "tenths"
      ? { ones: parts.ones + 1, tenths: parts.tenths - 10, hundredths: parts.hundredths }
      : { ones: parts.ones, tenths: parts.tenths + 1, hundredths: parts.hundredths - 10 };
  // 교환 결과는 반드시 자릿수 규칙을 만족해야 한다.
  normalizeModel(after);
  const beforeValue = partsHundredthsValue(parts);
  const afterValue = partsHundredthsValue(after);
  if (beforeValue !== afterValue) {
    throw new RangeError("교환이 값을 바꾸었습니다. 이 교환은 무효입니다.");
  }
  return { before: parts, after, beforeValue, afterValue, preserved: true };
}

/** 0.1 조각 열 개를 1 한 개로 바꾼다. */
export function exchangeTenths(parts: PlaceParts): ExchangeResult {
  return exchangeParts(parts, "tenths");
}

/** 0.01 조각 열 개를 0.1 한 개로 바꾼다. */
export function exchangeHundredths(parts: PlaceParts): ExchangeResult {
  return exchangeParts(parts, "hundredths");
}

/** 교환 행동 카탈로그의 방향·개수를 검증한 뒤 대응 교환으로 위임한다. */
export function exchangePlacePieces(parts: PlaceParts, action: ExchangeAction): ExchangeResult {
  if (action.count !== 10) {
    throw new TypeError("교환은 항상 열 개 단위입니다.");
  }
  if (action.from === "tenths" && action.to === "ones") return exchangeTenths(parts);
  if (action.from === "hundredths" && action.to === "tenths") return exchangeHundredths(parts);
  throw new TypeError(`지원하지 않는 교환 방향입니다: ${action.from} → ${action.to}`);
}

/** 부동소수점 비교를 금지하고 0~999 정수 hundredths만 비교한다. */
export function compareDecimals(a: number, b: number): Comparison {
  for (const value of [a, b]) {
    if (!Number.isInteger(value) || value < 0 || value > 999) {
      throw new TypeError(`비교 값은 0~999의 정수 hundredths여야 합니다: ${String(value)}`);
    }
  }
  if (a < b) return "less";
  if (a > b) return "greater";
  return "equal";
}

/** integer hundredths를 소수 표기로 바꾼다(70→"0.7", 102→"1.02", 40→"0.4"). */
export function formatDecimal(value: number): string {
  if (!Number.isInteger(value) || value < 0 || value > 999) {
    throw new TypeError(`표기할 값은 0~999의 정수 hundredths여야 합니다: ${String(value)}`);
  }
  const ones = Math.floor(value / 100);
  const tenths = Math.floor((value % 100) / 10);
  const hundredths = value % 10;
  if (hundredths === 0 && tenths === 0) return String(ones);
  if (hundredths === 0) return `${ones}.${tenths}`;
  return `${ones}.${tenths}${hundredths}`;
}

const rejected = (
  mission: DecimalMission,
  evidenceKeys: readonly string[],
  comparison?: Comparison,
): DecimalEvaluation => {
  const before = mission.starterModels[0]?.hundredthsValue ?? 0;
  return { accepted: false, comparison, beforeValue: before, afterValue: before, evidenceKeys };
};

function evaluateChoice(mission: DecimalMission, response: Extract<LearnerResponse, { kind: "choice" }>): DecimalEvaluation {
  const choice = mission.choices.find((item) => item.id === response.choiceId);
  const before = mission.starterModels[0]?.hundredthsValue ?? 0;
  if (!choice) {
    return rejected(mission, ["다시-확인"]);
  }
  const accepted = mission.expectedValues.includes(choice.hundredthsValue);
  return {
    accepted,
    beforeValue: before,
    afterValue: choice.hundredthsValue,
    evidenceKeys: accepted
      ? ["조각과-값-일치", `hundredths-${choice.hundredthsValue}`]
      : ["자리-조각-다시-세기"],
  };
}

function evaluateExchange(
  mission: DecimalMission,
  response: Extract<LearnerResponse, { kind: "exchange" }>,
): DecimalEvaluation {
  const beforeModel = mission.starterModels[0];
  if (!beforeModel) return rejected(mission, ["다시-확인"]);
  const { selected } = response;
  // 학생은 화면의 조각을 그대로 선택해야 한다: 선택이 시작 모형과 일치할 때만 교환한다.
  const matchesStarter =
    selected.ones === beforeModel.ones &&
    selected.tenths === beforeModel.tenths &&
    selected.hundredths === beforeModel.hundredths;
  if (!matchesStarter || beforeModel.tenths < 10) {
    return {
      accepted: false,
      beforeValue: beforeModel.hundredthsValue,
      afterValue: beforeModel.hundredthsValue,
      evidenceKeys: ["열-개-고르기"],
    };
  }
  const result = exchangeTenths(selected);
  return {
    accepted: result.preserved,
    beforeValue: result.beforeValue,
    afterValue: result.afterValue,
    evidenceKeys: ["열-개-교환", "값-보존", `hundredths-${result.afterValue}`],
  };
}

function evaluateCompose(
  mission: DecimalMission,
  response: Extract<LearnerResponse, { kind: "compose" }>,
): DecimalEvaluation {
  const starter = mission.starterModels[0];
  if (!starter) return rejected(mission, ["다시-확인"]);
  let placedValue: number;
  try {
    placedValue = normalizeModel(response.placed).hundredthsValue;
  } catch {
    return {
      accepted: false,
      beforeValue: starter.hundredthsValue,
      afterValue: starter.hundredthsValue,
      evidenceKeys: ["자리-상자-확인"],
    };
  }
  const choice = mission.choices.find((item) => item.id === response.choiceId);
  const piecesMatch = placedValue === starter.hundredthsValue;
  const notationMatch = choice !== undefined && choice.hundredthsValue === starter.hundredthsValue;
  const accepted = piecesMatch && notationMatch;
  return {
    accepted,
    beforeValue: placedValue,
    afterValue: choice?.hundredthsValue ?? placedValue,
    evidenceKeys: accepted
      ? ["조각-배치-일치", "표기-일치", `hundredths-${starter.hundredthsValue}`]
      : piecesMatch
        ? ["표기-다시-고르기"]
        : ["조각-배치-다시-확인"],
  };
}

function evaluateCompare(
  mission: DecimalMission,
  response: Extract<LearnerResponse, { kind: "compare" }>,
): DecimalEvaluation {
  const left = mission.starterModels[0];
  const right = mission.starterModels[1];
  if (!left || !right) return rejected(mission, ["다시-확인"]);
  const computed = compareDecimals(left.hundredthsValue, right.hundredthsValue);
  const evidenceChosen = response.evidenceChoiceIds.length > 0;
  const evidenceAccepted =
    evidenceChosen && response.evidenceChoiceIds.every((id) => mission.acceptedActionIds.includes(id));
  const accepted = response.comparison === computed && evidenceAccepted;
  return {
    accepted,
    comparison: computed,
    beforeValue: left.hundredthsValue,
    afterValue: right.hundredthsValue,
    evidenceKeys: [
      ...response.evidenceChoiceIds,
      accepted ? "자리-근거-확인" : "백분의-하나-값-비교",
    ],
  };
}

function evaluateOrderPair(
  mission: DecimalMission,
  response: Extract<LearnerResponse, { kind: "order-pair" }>,
): DecimalEvaluation {
  const cards = mission.choices;
  const values = new Map(cards.map((card) => [card.id, card.hundredthsValue]));
  for (const id of [...response.equalChoiceIds, ...response.orderedChoiceIds]) {
    if (!values.has(id)) return rejected(mission, ["다시-확인"]);
  }

  // 같은 값 짝: 선택한 카드가 2개 이상이고 값이 모두 같아야 한다.
  const pairValues = response.equalChoiceIds.map((id) => values.get(id) ?? -1);
  const pairCorrect =
    response.equalChoiceIds.length === 2 && pairValues[0] === pairValues[1] && pairValues[0] !== undefined;

  // 순서: 세 카드를 모두 배열하고 hundredths 값이 감소하지 않아야 한다.
  const orderCoversAll =
    response.orderedChoiceIds.length === cards.length && new Set(response.orderedChoiceIds).size === cards.length;
  const orderedValues = response.orderedChoiceIds.map((id) => values.get(id) ?? Number.NaN);
  const orderCorrect =
    orderCoversAll && orderedValues.every((value, index) => index === 0 || orderedValues[index - 1] <= value);

  const smallest = Math.min(...cards.map((card) => card.hundredthsValue));
  const largest = Math.max(...cards.map((card) => card.hundredthsValue));
  const keys: string[] = [];
  if (pairCorrect) keys.push("같은-값-짝");
  else keys.push("같은-값-다시-찾기");
  if (orderCorrect) keys.push("백분의-하나-값-순서");
  else keys.push("순서-다시-세기");

  return {
    accepted: pairCorrect && orderCorrect,
    comparison: compareDecimals(smallest, largest),
    beforeValue: smallest,
    afterValue: largest,
    evidenceKeys: keys,
  };
}

/**
 * 단일 판정 경계(계획 §7.2). 정오·충족·판단 보류 판정은 이 모듈만 수행하며,
 * 컴포넌트는 이 결과만 렌더링한다.
 */
export function evaluateResponse(mission: DecimalMission, response: LearnerResponse): DecimalEvaluation {
  switch (response.kind) {
    case "choice":
      return evaluateChoice(mission, response);
    case "exchange":
      return evaluateExchange(mission, response);
    case "compose":
      return evaluateCompose(mission, response);
    case "compare":
      return evaluateCompare(mission, response);
    case "order-pair":
      return evaluateOrderPair(mission, response);
  }
}
