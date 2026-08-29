import { describe, expect, it } from "vitest";
import { EXCHANGE_ACTIONS, MISSIONS } from "./missions";
import { validateContent } from "./validateContent";
import type { DecimalMission } from "../domain/types";

function broken(override: (missions: DecimalMission[]) => void): DecimalMission[] {
  const missions = structuredClone(MISSIONS) as DecimalMission[];
  override(missions);
  return missions;
}

describe("validateContent", () => {
  it("출고 콘텐츠는 오류 없이 통과한다", () => {
    const result = validateContent(MISSIONS, EXCHANGE_ACTIONS);
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it("미션이 6개가 아니면 실패한다", () => {
    const result = validateContent(broken((missions) => void missions.pop()), EXCHANGE_ACTIONS);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("6개");
  });

  it("미션 ID가 중복되면 실패한다", () => {
    const result = validateContent(
      broken((missions) => {
        missions[1] = { ...missions[1], id: missions[0].id };
      }),
      EXCHANGE_ACTIONS,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("중복");
  });

  it("sourceNote가 비어 있으면 실패한다", () => {
    const result = validateContent(
      broken((missions) => {
        missions[0] = { ...missions[0], sourceNote: "  " };
      }),
      EXCHANGE_ACTIONS,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("sourceNote");
  });

  it("misconceptionGuard가 없으면 실패한다", () => {
    const result = validateContent(
      broken((missions) => {
        missions[2] = { ...missions[2], misconceptionGuard: "" };
      }),
      EXCHANGE_ACTIONS,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("misconceptionGuard");
  });

  it("reviewStatus가 정의된 값이 아니면 실패한다", () => {
    const result = validateContent(
      broken((missions) => {
        missions[3] = { ...missions[3], reviewStatus: "draft" as unknown as "pending" };
      }),
      EXCHANGE_ACTIONS,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("reviewStatus");
  });

  it("starterModels의 hundredthsValue가 자릿수 합과 다르면 실패한다", () => {
    const result = validateContent(
      broken((missions) => {
        missions[0] = { ...missions[0], starterModels: [{ ones: 0, tenths: 7, hundredths: 0, hundredthsValue: 7 }] };
      }),
      EXCHANGE_ACTIONS,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("hundredthsValue");
  });

  it("교환 직전 (0,10,0)은 허용하지만 (1,10,0)은 실패한다", () => {
    const allowed = validateContent(MISSIONS, EXCHANGE_ACTIONS);
    expect(allowed.ok).toBe(true);

    const result = validateContent(
      broken((missions) => {
        missions[1] = { ...missions[1], starterModels: [{ ones: 1, tenths: 10, hundredths: 0, hundredthsValue: 200 }] };
      }),
      EXCHANGE_ACTIONS,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("(0,10,0)");
  });

  it("expectedValues에 0~999 범위를 벗어나거나 정수가 아닌 값이 있으면 실패한다", () => {
    for (const bad of [1000, -1, 34.5]) {
      const result = validateContent(
        broken((missions) => {
          missions[2] = { ...missions[2], expectedValues: [bad] };
        }),
        EXCHANGE_ACTIONS,
      );
      expect(result.ok).toBe(false);
    }
  });

  it("선택지 ID가 중복되면 실패한다", () => {
    const result = validateContent(
      broken((missions) => {
        const mission = missions[4];
        missions[4] = { ...mission, choices: [mission.choices[0], { ...mission.choices[1], id: mission.choices[0].id }] };
      }),
      EXCHANGE_ACTIONS,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("선택지 ID");
  });

  it("acceptedActionIds가 존재하지 않는 참조를 가지면 실패한다", () => {
    const result = validateContent(
      broken((missions) => {
        missions[0] = { ...missions[0], acceptedActionIds: ["choice-0-7", "no-such-action"] };
      }),
      EXCHANGE_ACTIONS,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("no-such-action");
  });

  it("어떤 승인 경로도 성공할 수 없는 미션이 있으면 실패한다", () => {
    const result = validateContent(
      broken((missions) => {
        missions[5] = {
          ...missions[5],
          choices: missions[5].choices.map((choice) => ({ ...choice, hundredthsValue: 5 })),
          acceptedActionIds: [],
        };
      }),
      EXCHANGE_ACTIONS,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("풀이");
  });

  it("선택지가 비어 있으면 실패한다", () => {
    const result = validateContent(
      broken((missions) => {
        missions[4] = { ...missions[4], choices: [] };
      }),
      EXCHANGE_ACTIONS,
    );
    expect(result.ok).toBe(false);
  });

  it("복수 해법을 제공하는 미션이 하나도 없으면 실패한다", () => {
    const result = validateContent(
      broken((missions) => {
        for (const [index, mission] of missions.entries()) {
          missions[index] = { ...mission, acceptedActionIds: mission.acceptedActionIds.slice(0, 1) };
        }
      }),
      EXCHANGE_ACTIONS,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("복수");
  });

  it("어린이용 문구 검사에서 기술 용어가 섞이면 실패한다", () => {
    const result = validateContent(
      broken((missions) => {
        missions[3] = { ...missions[3], misconceptionGuard: "undefined 상태를 NaN과 비교하지 않게 한다" };
      }),
      EXCHANGE_ACTIONS,
    );
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toContain("어린이용");
  });
});
