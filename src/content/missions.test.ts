import { describe, expect, it } from "vitest";
import { EXCHANGE_ACTIONS, MISSIONS, MISSION_ORDER } from "./missions";
import { validateContent } from "./validateContent";
import type { DecimalMission, MissionId } from "../domain/types";

const PLANNED_ORDER: readonly MissionId[] = [
  "decimal-tenths-01",
  "decimal-one-02",
  "decimal-hundredths-03",
  "decimal-compare-04",
  "decimal-zero-05",
  "decimal-mixed-06",
];

describe("고정 미션 콘텐츠", () => {
  it("정확히 6개의 계획된 미션을 계획 순서대로 제공한다", () => {
    expect(MISSIONS).toHaveLength(6);
    expect(MISSION_ORDER).toEqual(PLANNED_ORDER);
    expect(MISSIONS.map((mission) => mission.id)).toEqual(PLANNED_ORDER);
  });

  it("미션 ID와 선택지 ID는 각각 유일하다", () => {
    const missionIds = MISSIONS.map((mission) => mission.id);
    expect(new Set(missionIds).size).toBe(missionIds.length);
    for (const mission of MISSIONS) {
      const choiceIds = mission.choices.map((choice) => choice.id);
      expect(new Set(choiceIds).size).toBe(choiceIds.length);
    }
  });

  it("모든 미션은 sourceNote, reviewStatus, misconceptionGuard를 가진다", () => {
    for (const mission of MISSIONS) {
      expect(mission.sourceNote.trim().length).toBeGreaterThan(0);
      expect(mission.misconceptionGuard.trim().length).toBeGreaterThan(0);
      expect(["pending", "approved"]).toContain(mission.reviewStatus);
    }
  });

  it("starterModels의 hundredthsValue는 자릿수 합과 일치한다", () => {
    for (const mission of MISSIONS) {
      expect(mission.starterModels.length).toBeGreaterThan(0);
      for (const model of mission.starterModels) {
        expect(model.hundredthsValue).toBe(model.ones * 100 + model.tenths * 10 + model.hundredths);
      }
    }
  });

  it("expectedValues는 모두 0~999의 정수다", () => {
    for (const mission of MISSIONS) {
      expect(mission.expectedValues.length).toBeGreaterThan(0);
      for (const value of mission.expectedValues) {
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(999);
      }
    }
  });

  it("선택지 표시는 비어 있지 않고 값은 0~999 정수다", () => {
    for (const mission of MISSIONS) {
      expect(mission.choices.length).toBeGreaterThan(0);
      for (const choice of mission.choices) {
        expect(choice.display.trim().length).toBeGreaterThan(0);
        expect(Number.isInteger(choice.hundredthsValue)).toBe(true);
        expect(choice.hundredthsValue).toBeGreaterThanOrEqual(0);
        expect(choice.hundredthsValue).toBeLessThanOrEqual(999);
      }
    }
  });

  it("decimal-one-02는 교환 전 (0,10,0)과 교환 후 (1,0,0) 모형을 가진다", () => {
    const mission = MISSIONS.find((item) => item.id === "decimal-one-02");
    expect(mission).toBeDefined();
    expect(mission?.starterModels[0]).toMatchObject({ ones: 0, tenths: 10, hundredths: 0, hundredthsValue: 100 });
    expect(mission?.starterModels[1]).toMatchObject({ ones: 1, tenths: 0, hundredths: 0, hundredthsValue: 100 });
  });

  it("0.1 조각 7개 미션은 0.7과 0.70을 모두 인정하는 복수 표현을 제공한다", () => {
    const mission = MISSIONS.find((item) => item.id === "decimal-tenths-01");
    const acceptedDisplays = mission?.choices
      .filter((choice) => mission.acceptedActionIds.includes(choice.id))
      .map((choice) => choice.display);
    expect(acceptedDisplays).toEqual(expect.arrayContaining(["0.7", "0.70"]));
  });

  it("decimal-mixed-06은 같은 값 짝과 두 가지 올바른 순서 해법을 인정한다", () => {
    const mission = MISSIONS.find((item) => item.id === "decimal-mixed-06");
    expect(mission?.acceptedActionIds.some((id) => id.startsWith("equal-pair:"))).toBe(true);
    expect(mission?.acceptedActionIds.filter((id) => id.startsWith("order:"))).toHaveLength(2);
  });

  it("교환 행동 카탈로그는 tenths→ones, hundredths→tenths 열 개 교환만 제공한다", () => {
    expect(EXCHANGE_ACTIONS.map((option) => option.id)).toEqual([
      "exchange-tenths-to-ones",
      "exchange-hundredths-to-tenths",
    ]);
    for (const option of EXCHANGE_ACTIONS) {
      expect(option.action.count).toBe(10);
    }
  });

  it("출고 콘텐츠는 검수기 전체 규칙을 통과한다", () => {
    const result = validateContent(MISSIONS, EXCHANGE_ACTIONS);
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });
});

describe("출고 콘텐츠의 판정 가능성", () => {
  it("모든 미션은 최소 하나의 승인된 풀이 경로를 가진다", () => {
    for (const mission of MISSIONS) {
      const acceptableChoice = mission.choices.some((choice) => mission.expectedValues.includes(choice.hundredthsValue));
      const acceptableAction = mission.acceptedActionIds.some((id) =>
        EXCHANGE_ACTIONS.some((option) => option.id === id),
      );
      const acceptableDerived = mission.acceptedActionIds.some(
        (id) => id.startsWith("order:") || id.startsWith("equal-pair:"),
      );
      expect(acceptableChoice || acceptableAction || acceptableDerived).toBe(true);
    }
  });
});

describe("검수 상태 전환", () => {
  it("모든 미션은 사람 검수 전까지 pending 상태다", () => {
    // docs/content-review.md의 승인 기록이 채워진 뒤에만 approved로 바꾼다.
    for (const mission of MISSIONS) {
      expect(mission.reviewStatus).toBe("pending");
    }
  });
});

// 테스트 편의를 위한 미션 복제 헬퍼 (다른 테스트 파일에서도 사용).
export function cloneMissions(): DecimalMission[] {
  return structuredClone(MISSIONS) as DecimalMission[];
}
