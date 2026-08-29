import { createRef } from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { App } from "../../src/app/App";
import { ExchangeWorkbench } from "../../src/features/decimal-exchange/ExchangeWorkbench";
import { LearningReport } from "../../src/features/report/LearningReport";
import { MISSIONS } from "../../src/content/missions";
import { createInitialSessionState, sessionReducer, FLOW_STATIONS, type SessionState } from "../../src/app/sessionReducer";
import type { LearnerResponse } from "../../src/domain/types";

const CORRECT: readonly LearnerResponse[] = [
  { kind: "choice", choiceId: "choice-0-7" },
  { kind: "choice", choiceId: "choice-1" },
  { kind: "exchange", selected: { ones: 0, tenths: 10, hundredths: 0 } },
  { kind: "compose", placed: { ones: 0, tenths: 3, hundredths: 4 }, choiceId: "choice-0-34" },
  { kind: "compare", comparison: "greater", evidenceChoiceIds: ["ev-hundredths-70-65"] },
  { kind: "compare", comparison: "equal", evidenceChoiceIds: ["ev-40-40"] },
  {
    kind: "order-pair",
    equalChoiceIds: ["card-1-2", "card-1-20"],
    orderedChoiceIds: ["card-1-02", "card-1-2", "card-1-20"],
  },
];

function stateAt(flowIndex: number, response?: LearnerResponse): SessionState {
  let state = sessionReducer(createInitialSessionState(), { type: "START" });
  for (let index = 0; index < flowIndex; index += 1) {
    const missionIndex = FLOW_STATIONS[index]?.missionIndex ?? -1;
    state = sessionReducer(state, {
      type: "SUBMIT_RESPONSE",
      flowIndex: state.flowIndex,
      missionId: MISSIONS[missionIndex].id,
      response: CORRECT[index],
      revision: state.revision,
    });
    state = sessionReducer(state, { type: "CONTINUE", flowIndex: state.flowIndex, revision: state.revision });
  }
  if (response) {
    const missionIndex = FLOW_STATIONS[flowIndex]?.missionIndex ?? -1;
    state = sessionReducer(state, {
      type: "SUBMIT_RESPONSE",
      flowIndex: state.flowIndex,
      missionId: MISSIONS[missionIndex].id,
      response,
      revision: state.revision,
    });
  }
  return state;
}

function completedReport(): SessionState {
  let state = stateAt(FLOW_STATIONS.length - 1);
  state = sessionReducer(state, {
    type: "SUBMIT_RESPONSE",
    flowIndex: state.flowIndex,
    missionId: "decimal-mixed-06",
    response: CORRECT[FLOW_STATIONS.length - 1],
    revision: state.revision,
  });
  state = sessionReducer(state, { type: "CONTINUE", flowIndex: state.flowIndex, revision: state.revision });
  return state;
}

async function expectNoSeriousViolations(container: HTMLElement) {
  const results = await axe(container);
  const blocking = results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical");
  if (blocking.length > 0) {
    throw new Error(blocking.map((violation) => `${violation.id}: ${violation.description}`).join("\n"));
  }
  expect(blocking).toEqual([]);
}

describe("자동 접근성 검사(axe)", () => {
  it("입구 화면", async () => {
    const { container } = render(<App />);
    await expectNoSeriousViolations(container);
  });

  it("조각 관찰 단계", async () => {
    const { container } = render(<ExchangeWorkbench state={stateAt(0)} dispatch={() => {}} headingRef={createRef()} />);
    await expectNoSeriousViolations(container);
  });

  it("열 개 교환 단계", async () => {
    const { container } = render(<ExchangeWorkbench state={stateAt(2)} dispatch={() => {}} headingRef={createRef()} />);
    await expectNoSeriousViolations(container);
  });

  it("소수로 쓰기 단계", async () => {
    const { container } = render(<ExchangeWorkbench state={stateAt(3)} dispatch={() => {}} headingRef={createRef()} />);
    await expectNoSeriousViolations(container);
  });

  it("순서와 짝 단계", async () => {
    const { container } = render(<ExchangeWorkbench state={stateAt(6)} dispatch={() => {}} headingRef={createRef()} />);
    await expectNoSeriousViolations(container);
  });

  it("교환 기록 화면", async () => {
    const { container } = render(<LearningReport state={completedReport()} headingRef={createRef()} />);
    await expectNoSeriousViolations(container);
  });
});
