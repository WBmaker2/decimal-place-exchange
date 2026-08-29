import { describe, expect, it } from "vitest";
import { MISSIONS } from "../content/missions";
import type { DecimalEvaluation, DecimalMission, LearnerResponse } from "./types";
import {
  compareDecimals,
  evaluateResponse,
  exchangeHundredths,
  exchangePlacePieces,
  exchangeTenths,
  normalizeModel,
  parseDecimal,
  partsHundredthsValue,
} from "./decimalModel";

function missionById(id: string): DecimalMission {
  const mission = MISSIONS.find((item) => item.id === id);
  if (!mission) throw new Error(`미션 없음: ${id}`);
  return mission;
}

function evaluate(missionId: string, response: LearnerResponse): DecimalEvaluation {
  return evaluateResponse(missionById(missionId), response);
}

describe("parseDecimal — 표기를 integer hundredths로 정규화(12건)", () => {
  const cases: readonly (readonly [string, number])[] = [
    ["0", 0],
    ["7", 700],
    ["1", 100],
    ["0.4", 40],
    ["0.40", 40],
    ["0.07", 7],
    ["0.34", 34],
    ["1.2", 120],
    ["1.02", 102],
    ["1.20", 120],
    ["9.99", 999],
    ["3.4", 340],
  ];
  it.each(cases)('parseDecimal(%j) → %i', (input, expected) => {
    expect(parseDecimal(input)).toBe(expected);
  });
});

describe("parseDecimal — 잘못된 문자열 8건", () => {
  const invalid = ["", "abc", "0.", ".5", "0.123", "10", "1.2.3", "-0.5"];
  it.each(invalid.map((input) => [input] as const))("parseDecimal(%j) → null", (input) => {
    expect(parseDecimal(input)).toBeNull();
  });
  it("주변 공백과 쉼표 표기도 받지 않는다", () => {
    expect(parseDecimal(" 0.4")).toBeNull();
    expect(parseDecimal("1,2")).toBeNull();
  });
});

describe("normalizeModel — 자릿수 규칙", () => {
  it("(0,10,0) 교환 직전 상태만 10을 허용한다", () => {
    expect(normalizeModel({ ones: 0, tenths: 10, hundredths: 0 })).toEqual({
      ones: 0,
      tenths: 10,
      hundredths: 0,
      hundredthsValue: 100,
    });
  });
  it("일반 자릿수 모형을 정규화한다", () => {
    expect(normalizeModel({ ones: 1, tenths: 2, hundredths: 3 }).hundredthsValue).toBe(123);
    expect(normalizeModel({ ones: 0, tenths: 7, hundredths: 0 }).hundredthsValue).toBe(70);
  });
  it("규칙을 벗어난 자릿수는 던진다", () => {
    expect(() => normalizeModel({ ones: 1, tenths: 10, hundredths: 0 })).toThrow();
    expect(() => normalizeModel({ ones: 0, tenths: 0, hundredths: 10 })).toThrow();
    expect(() => normalizeModel({ ones: -1, tenths: 0, hundredths: 0 })).toThrow();
    expect(() => normalizeModel({ ones: 0.5, tenths: 0, hundredths: 0 })).toThrow();
  });
});

describe("열 개 교환 8건", () => {
  it("1. (0,10,0) → (1,0,0) 교환하고 값 100을 보존한다", () => {
    const result = exchangeTenths({ ones: 0, tenths: 10, hundredths: 0 });
    expect(result.after).toEqual({ ones: 1, tenths: 0, hundredths: 0 });
    expect(result.beforeValue).toBe(100);
    expect(result.afterValue).toBe(100);
    expect(result.preserved).toBe(true);
  });
  it("2. 0.1 조각이 열 개 미만이면 실패한다", () => {
    expect(() => exchangeTenths({ ones: 0, tenths: 7, hundredths: 0 })).toThrow();
  });
  it("3. (1,10,0) → (2,0,0) 교환도 값 200을 보존한다", () => {
    const result = exchangeTenths({ ones: 1, tenths: 10, hundredths: 0 });
    expect(result.after).toEqual({ ones: 2, tenths: 0, hundredths: 0 });
    expect(result.beforeValue).toBe(200);
    expect(result.afterValue).toBe(200);
  });
  it("4. 교환 결과가 자릿수 규칙을 벗어나면 실패한다", () => {
    // (0,20,5)에서 열 개를 바꾸면 (1,10,5)가 되어 규칙 위반이다.
    expect(() => exchangeTenths({ ones: 0, tenths: 20, hundredths: 5 })).toThrow();
  });
  it("5. 0.01 열 개를 0.1 한 개로 교환한다", () => {
    const result = exchangeHundredths({ ones: 0, tenths: 0, hundredths: 10 });
    expect(result.after).toEqual({ ones: 0, tenths: 1, hundredths: 0 });
    expect(result.beforeValue).toBe(10);
    expect(result.afterValue).toBe(10);
  });
  it("6. (0,1,10) → (0,2,0) 교환도 값 20을 보존한다", () => {
    const result = exchangeHundredths({ ones: 0, tenths: 1, hundredths: 10 });
    expect(result.after).toEqual({ ones: 0, tenths: 2, hundredths: 0 });
    expect(result.beforeValue).toBe(20);
    expect(result.afterValue).toBe(20);
  });
  it("7. 0.01 조각이 열 개 미만이면 실패한다", () => {
    expect(() => exchangeHundredths({ ones: 0, tenths: 5, hundredths: 4 })).toThrow();
  });
  it("8. exchangePlacePieces는 행동 방향과 개수를 검증하고 위임한다", () => {
    const dispatched = exchangePlacePieces({ ones: 0, tenths: 10, hundredths: 0 }, {
      from: "tenths",
      to: "ones",
      count: 10,
    });
    expect(dispatched.after).toEqual({ ones: 1, tenths: 0, hundredths: 0 });
    const wrongDirection = { from: "hundredths", to: "ones", count: 10 } as unknown as Parameters<
      typeof exchangePlacePieces
    >[1];
    expect(() => exchangePlacePieces({ ones: 0, tenths: 10, hundredths: 0 }, wrongDirection)).toThrow();
    const wrongCount = { from: "tenths", to: "ones", count: 5 } as unknown as Parameters<
      typeof exchangePlacePieces
    >[1];
    expect(() => exchangePlacePieces({ ones: 0, tenths: 10, hundredths: 0 }, wrongCount)).toThrow();
    expect(() =>
      exchangePlacePieces({ ones: 0, tenths: 0, hundredths: 10 }, { from: "tenths", to: "ones", count: 10 }),
    ).toThrow();
  });
});

describe("값 보존 8건 — 교환과 표현이 값을 바꾸지 않는다", () => {
  const preservedCases: readonly (readonly [string, () => number, () => number])[] = [
    ["0.1 열 개 → 1", () => exchangeTenths({ ones: 0, tenths: 10, hundredths: 0 }).beforeValue, () => 100],
    ["교환 후 (1,0,0)", () => exchangeTenths({ ones: 0, tenths: 10, hundredths: 0 }).afterValue, () => 100],
    ["(1,10,0) 교환 전", () => exchangeTenths({ ones: 1, tenths: 10, hundredths: 0 }).beforeValue, () => 200],
    ["0.01 열 개 교환 후", () => exchangeHundredths({ ones: 0, tenths: 1, hundredths: 10 }).afterValue, () => 20],
  ];
  it.each(preservedCases)("%s", (_label, actual, expected) => {
    expect(actual()).toBe(expected());
  });
  it("0.4와 0.40은 같은 hundredths 값이다", () => {
    expect(parseDecimal("0.4")).toBe(parseDecimal("0.40"));
  });
  it("1.2와 1.20은 같은 hundredths 값이다", () => {
    expect(parseDecimal("1.2")).toBe(parseDecimal("1.20"));
  });
  it("0.1 세 개 + 0.01 네 개는 0.34와 같다", () => {
    expect(partsHundredthsValue({ ones: 0, tenths: 3, hundredths: 4 })).toBe(parseDecimal("0.34"));
  });
  it("교환 전 (0,10,0)의 값은 1과 같다", () => {
    expect(partsHundredthsValue({ ones: 0, tenths: 10, hundredths: 0 })).toBe(parseDecimal("1"));
  });
});

describe("0.4 = 0.40 동치 4건", () => {
  it("표기가 달라도 정규화 값이 같다", () => {
    expect(parseDecimal("0.4")).toBe(40);
    expect(parseDecimal("0.40")).toBe(40);
  });
  it("compareDecimals는 equal을 반환한다", () => {
    expect(compareDecimals(40, 40)).toBe("equal");
  });
  it("동치 미션에서 같아요 근거를 인정한다", () => {
    const result = evaluate("decimal-zero-05", {
      kind: "compare",
      comparison: "equal",
      evidenceChoiceIds: ["ev-40-40"],
    });
    expect(result.accepted).toBe(true);
    expect(result.comparison).toBe("equal");
  });
  it("끝의 0 때문에 크다고 판단하면 기각한다", () => {
    const result = evaluate("decimal-zero-05", {
      kind: "compare",
      comparison: "greater",
      evidenceChoiceIds: ["ev-longer-zero"],
    });
    expect(result.accepted).toBe(false);
  });
});

describe("0.7 > 0.65 비교 4건", () => {
  it("compareDecimals는 정수 hundredths를 비교한다", () => {
    expect(compareDecimals(70, 65)).toBe("greater");
    expect(compareDecimals(65, 70)).toBe("less");
    expect(compareDecimals(120, 120)).toBe("equal");
  });
  it("정수가 아니거나 범위를 벗어나면 던진다(부동소수점 비교 금지)", () => {
    expect(() => compareDecimals(70.5, 65)).toThrow();
    expect(() => compareDecimals(-1, 65)).toThrow();
    expect(() => compareDecimals(1000, 65)).toThrow();
  });
  it("0.7 > 0.65를 백분위 근거로 인정한다", () => {
    const result = evaluate("decimal-compare-04", {
      kind: "compare",
      comparison: "greater",
      evidenceChoiceIds: ["ev-hundredths-70-65"],
    });
    expect(result.accepted).toBe(true);
    expect(result.comparison).toBe("greater");
    expect(result.beforeValue).toBe(70);
    expect(result.afterValue).toBe(65);
  });
  it("자릿수 오개념 근거는 비교가 맞아도 기각한다", () => {
    const result = evaluate("decimal-compare-04", {
      kind: "compare",
      comparison: "greater",
      evidenceChoiceIds: ["ev-longer-number"],
    });
    expect(result.accepted).toBe(false);
  });
});

describe("여섯 미션의 기대 결과를 순수 함수로 재현한다", () => {
  it("decimal-tenths-01: 0.7과 0.70을 모두 인정하고 0.07을 기각한다", () => {
    expect(evaluate("decimal-tenths-01", { kind: "choice", choiceId: "choice-0-7" }).accepted).toBe(true);
    expect(evaluate("decimal-tenths-01", { kind: "choice", choiceId: "choice-0-70" }).accepted).toBe(true);
    expect(evaluate("decimal-tenths-01", { kind: "choice", choiceId: "choice-0-07" }).accepted).toBe(false);
    expect(evaluate("decimal-tenths-01", { kind: "choice", choiceId: "choice-7" }).afterValue).toBe(700);
  });

  it("decimal-one-02: 예측 1 인정, 0.10 기각, 교환은 값 보존으로 성공", () => {
    expect(evaluate("decimal-one-02", { kind: "choice", choiceId: "choice-1" }).accepted).toBe(true);
    const wrongPredict = evaluate("decimal-one-02", { kind: "choice", choiceId: "choice-0-10" });
    expect(wrongPredict.accepted).toBe(false);
    const exchange = evaluate("decimal-one-02", {
      kind: "exchange",
      selected: { ones: 0, tenths: 10, hundredths: 0 },
    });
    expect(exchange.accepted).toBe(true);
    expect(exchange.beforeValue).toBe(100);
    expect(exchange.afterValue).toBe(100);
    expect(evaluate("decimal-one-02", { kind: "exchange", selected: { ones: 0, tenths: 5, hundredths: 0 } }).accepted).toBe(false);
  });

  it("decimal-hundredths-03: 배치와 표기가 모두 맞아야 인정한다", () => {
    const good = evaluate("decimal-hundredths-03", {
      kind: "compose",
      placed: { ones: 0, tenths: 3, hundredths: 4 },
      choiceId: "choice-0-34",
    });
    expect(good.accepted).toBe(true);
    expect(good.beforeValue).toBe(34);
    expect(
      evaluate("decimal-hundredths-03", {
        kind: "compose",
        placed: { ones: 0, tenths: 4, hundredths: 3 },
        choiceId: "choice-0-34",
      }).accepted,
    ).toBe(false);
    expect(
      evaluate("decimal-hundredths-03", {
        kind: "compose",
        placed: { ones: 0, tenths: 3, hundredths: 4 },
        choiceId: "choice-0-43",
      }).accepted,
    ).toBe(false);
  });

  it("decimal-mixed-06: 같은 값 짝과 오름차순 배열을 인정한다", () => {
    const good = evaluate("decimal-mixed-06", {
      kind: "order-pair",
      equalChoiceIds: ["card-1-2", "card-1-20"],
      orderedChoiceIds: ["card-1-02", "card-1-2", "card-1-20"],
    });
    expect(good.accepted).toBe(true);
    expect(good.comparison).toBe("less");
    const otherOrder = evaluate("decimal-mixed-06", {
      kind: "order-pair",
      equalChoiceIds: ["card-1-20", "card-1-2"],
      orderedChoiceIds: ["card-1-02", "card-1-20", "card-1-2"],
    });
    expect(otherOrder.accepted).toBe(true);
    expect(
      evaluate("decimal-mixed-06", {
        kind: "order-pair",
        equalChoiceIds: ["card-1-2", "card-1-02"],
        orderedChoiceIds: ["card-1-02", "card-1-2", "card-1-20"],
      }).accepted,
    ).toBe(false);
    expect(
      evaluate("decimal-mixed-06", {
        kind: "order-pair",
        equalChoiceIds: ["card-1-2", "card-1-20"],
        orderedChoiceIds: ["card-1-2", "card-1-02", "card-1-20"],
      }).accepted,
    ).toBe(false);
  });

  it("모든 평가는 비어 있지 않은 evidenceKeys를 반환한다", () => {
    const evaluations = [
      evaluate("decimal-tenths-01", { kind: "choice", choiceId: "choice-0-7" }),
      evaluate("decimal-one-02", { kind: "exchange", selected: { ones: 0, tenths: 10, hundredths: 0 } }),
      evaluate("decimal-hundredths-03", {
        kind: "compose",
        placed: { ones: 0, tenths: 3, hundredths: 4 },
        choiceId: "choice-0-34",
      }),
      evaluate("decimal-compare-04", { kind: "compare", comparison: "greater", evidenceChoiceIds: ["ev-tenths-first"] }),
      evaluate("decimal-zero-05", { kind: "compare", comparison: "equal", evidenceChoiceIds: ["ev-trailing-zero"] }),
      evaluate("decimal-mixed-06", {
        kind: "order-pair",
        equalChoiceIds: ["card-1-2", "card-1-20"],
        orderedChoiceIds: ["card-1-02", "card-1-2", "card-1-20"],
      }),
    ];
    for (const evaluation of evaluations) {
      expect(evaluation.evidenceKeys.length).toBeGreaterThan(0);
    }
  });
});

describe("판정 경계는 입력을 변이시키지 않는다", () => {
  it("frozen 조각 상태로 교환을 수행해도 입력이 그대로다", () => {
    const input = Object.freeze({ ones: 0, tenths: 10, hundredths: 0 });
    const result = exchangeTenths(input);
    expect(result.after.ones).toBe(1);
    expect(input).toEqual({ ones: 0, tenths: 10, hundredths: 0 });
  });
  it("frozen 미션으로 평가해도 미션이 그대로다", () => {
    const mission = missionById("decimal-zero-05");
    const snapshot = JSON.stringify(mission);
    evaluateResponse(mission, { kind: "compare", comparison: "equal", evidenceChoiceIds: ["ev-40-40"] });
    expect(JSON.stringify(mission)).toBe(snapshot);
  });
  it("미션과 응답 종류가 어긋나면 예외 대신 기각한다", () => {
    const result = evaluateResponse(missionById("decimal-tenths-01"), {
      kind: "exchange",
      selected: { ones: 0, tenths: 10, hundredths: 0 },
    });
    expect(result.accepted).toBe(false);
  });
});
