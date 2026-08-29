import { describe, expect, it } from "vitest";
import { MISSIONS } from "../content/missions";
import type { LearnerResponse } from "../domain/types";
import { FLOW_STATIONS, createInitialSessionState, sessionReducer, type SessionAction, type SessionState } from "./sessionReducer";

const CORRECT_BY_FLOW: readonly LearnerResponse[] = [
  { kind: "choice", choiceId: "choice-0-7" }, // 0 OBSERVE decimal-tenths-01
  { kind: "choice", choiceId: "choice-1" }, // 1 PREDICT decimal-one-02
  { kind: "exchange", selected: { ones: 0, tenths: 10, hundredths: 0 } }, // 2 EXCHANGE decimal-one-02
  { kind: "compose", placed: { ones: 0, tenths: 3, hundredths: 4 }, choiceId: "choice-0-34" }, // 3 WRITE
  { kind: "compare", comparison: "greater", evidenceChoiceIds: ["ev-hundredths-70-65"] }, // 4 COMPARE
  { kind: "compare", comparison: "equal", evidenceChoiceIds: ["ev-40-40"] }, // 5 EQUIVALENCE decimal-zero-05
  {
    kind: "order-pair",
    equalChoiceIds: ["card-1-2", "card-1-20"],
    orderedChoiceIds: ["card-1-02", "card-1-2", "card-1-20"],
  }, // 6 EQUIVALENCE decimal-mixed-06
];

function started(): SessionState {
  return sessionReducer(createInitialSessionState(), { type: "START" });
}

function submit(state: SessionState, flowIndex: number, response: LearnerResponse): SessionState {
  const missionIndex = FLOW_STATIONS[flowIndex]?.missionIndex ?? -1;
  const missionId = missionIndex >= 0 ? MISSIONS[missionIndex].id : "decimal-tenths-01";
  return sessionReducer(state, {
    type: "SUBMIT_RESPONSE",
    flowIndex,
    missionId,
    response,
    revision: state.revision,
  });
}

function advance(state: SessionState): SessionState {
  return sessionReducer(state, { type: "CONTINUE", flowIndex: state.flowIndex, revision: state.revision });
}

function completeAll(state: SessionState): SessionState {
  let current = state;
  for (let index = 0; index < FLOW_STATIONS.length; index += 1) {
    current = advance(submit(current, current.flowIndex, CORRECT_BY_FLOW[index]));
  }
  return current;
}

describe("세션 전이표", () => {
  it("초기 상태는 INTRO이고 미션이 없다", () => {
    const state = createInitialSessionState();
    expect(state.step).toBe("INTRO");
    expect(state.flowIndex).toBe(-1);
    expect(state.missionIndex).toBe(-1);
    expect(state.results.every((result) => result === undefined)).toBe(true);
  });

  it("START는 OBSERVE(미션 0)로만 이동한다", () => {
    const state = started();
    expect(state.step).toBe("OBSERVE");
    expect(state.flowIndex).toBe(0);
    expect(state.missionIndex).toBe(0);
  });

  it("INTRO에서 제출·이동·뒤로는 상태를 바꾸지 않는다", () => {
    const base = createInitialSessionState();
    expect(sessionReducer(base, { type: "SUBMIT_RESPONSE", flowIndex: 0, missionId: "decimal-tenths-01", response: CORRECT_BY_FLOW[0], revision: 0 })).toBe(base);
    expect(sessionReducer(base, { type: "CONTINUE", flowIndex: 0, revision: 0 })).toBe(base);
    expect(sessionReducer(base, { type: "GO_BACK", revision: 0 })).toBe(base);
  });

  it("필수 응답 없이는 다음 단계로 가지 않는다", () => {
    const state = started();
    const moved = advance(state);
    expect(moved).toBe(state);
  });

  it("EQUIVALENCE 단계는 두 미션(decimal-zero-05, decimal-mixed-06)을 순서대로 거친다", () => {
    let state = started();
    for (let index = 0; index < 5; index += 1) {
      state = advance(submit(state, state.flowIndex, CORRECT_BY_FLOW[index]));
    }
    expect(state.step).toBe("EQUIVALENCE");
    expect(state.missionIndex).toBe(4);
    state = advance(submit(state, state.flowIndex, CORRECT_BY_FLOW[5]));
    expect(state.step).toBe("EQUIVALENCE");
    expect(state.missionIndex).toBe(5);
  });
});

describe("응답 제출과 피드백 잠금", () => {
  it("정답 제출은 피드백을 열고 CONTINUE로 다음 단계에 간다", () => {
    let state = started();
    state = submit(state, 0, CORRECT_BY_FLOW[0]);
    expect(state.awaitingFeedback).toBe(true);
    expect(state.results[0]?.status).toBe("accepted");
    expect(state.step).toBe("OBSERVE");
    state = advance(state);
    expect(state.step).toBe("PREDICT");
    expect(state.missionIndex).toBe(1);
    expect(state.awaitingFeedback).toBe(false);
  });

  it("오답 직후에는 수정 기회가 남고, CONTINUE하면 판단 보류로 기록된다", () => {
    let state = started();
    state = submit(state, 0, { kind: "choice", choiceId: "choice-0-07" });
    expect(state.awaitingFeedback).toBe(true);
    expect(state.results[0]?.attempts).toHaveLength(1);
    expect(state.results[0]?.status).toBe("in-progress");
    state = advance(state);
    expect(state.results[0]?.status).toBe("deferred");
    expect(state.step).toBe("PREDICT");
  });

  it("REQUEST_RETRY 뒤 두 번째 제출이 맞으면 accepted로 끝난다", () => {
    let state = started();
    state = submit(state, 0, { kind: "choice", choiceId: "choice-0-07" });
    state = sessionReducer(state, { type: "REQUEST_RETRY", flowIndex: 0, revision: state.revision });
    expect(state.awaitingFeedback).toBe(false);
    state = submit(state, 0, CORRECT_BY_FLOW[0]);
    expect(state.results[0]?.attempts).toHaveLength(2);
    expect(state.results[0]?.status).toBe("accepted");
    expect(state.results[0]?.attempts[0].evaluation.accepted).toBe(false);
    expect(state.results[0]?.attempts[1].evaluation.accepted).toBe(true);
  });

  it("수정 기회는 한 번뿐이고 세 번째 제출은 무시된다", () => {
    let state = started();
    state = submit(state, 0, { kind: "choice", choiceId: "choice-0-07" });
    state = sessionReducer(state, { type: "REQUEST_RETRY", flowIndex: 0, revision: state.revision });
    state = submit(state, 0, { kind: "choice", choiceId: "choice-0-07" });
    const locked = state;
    state = submit(state, 0, CORRECT_BY_FLOW[0]);
    expect(state).toBe(locked);
    expect(state.results[0]?.attempts).toHaveLength(2);
    expect(state.results[0]?.status).toBe("deferred");
  });

  it("피드백이 열려 있는 동안에는 새 응답을 받지 않는다", () => {
    let state = started();
    state = submit(state, 0, CORRECT_BY_FLOW[0]);
    const locked = state;
    state = submit(state, 0, { kind: "choice", choiceId: "choice-0-70" });
    expect(state).toBe(locked);
  });

  it("완료(accepted)한 단계를 다시 제출해도 결과가 바뀌지 않는다", () => {
    let state = started();
    state = submit(state, 0, CORRECT_BY_FLOW[0]);
    state = advance(state);
    state = sessionReducer(state, { type: "GO_BACK", revision: state.revision });
    const locked = state;
    state = submit(state, 0, { kind: "choice", choiceId: "choice-0-07" });
    expect(state).toBe(locked);
    expect(state.results[0]?.status).toBe("accepted");
  });
});

describe("오래된 응답과 알 수 없는 행동 무시", () => {
  it("revision이 어긋난 응답은 상태를 바꾸지 않는다", () => {
    let state = started();
    state = submit(state, 0, { kind: "choice", choiceId: "choice-0-07" });
    const stale = sessionReducer(state, {
      type: "SUBMIT_RESPONSE",
      flowIndex: 0,
      missionId: "decimal-tenths-01",
      response: CORRECT_BY_FLOW[0],
      revision: state.revision - 1,
    });
    expect(stale).toBe(state);
  });

  it("flowIndex나 missionId가 어긋난 응답은 상태를 바꾸지 않는다", () => {
    const state = started();
    const wrongFlow = sessionReducer(state, {
      type: "SUBMIT_RESPONSE",
      flowIndex: 3,
      missionId: "decimal-hundredths-03",
      response: CORRECT_BY_FLOW[3],
      revision: state.revision,
    });
    expect(wrongFlow).toBe(state);
    const wrongMission = sessionReducer(state, {
      type: "SUBMIT_RESPONSE",
      flowIndex: 0,
      missionId: "decimal-hundredths-03",
      response: CORRECT_BY_FLOW[0],
      revision: state.revision,
    });
    expect(wrongMission).toBe(state);
  });

  it("알 수 없는 action은 상태를 바꾸지 않는다", () => {
    const state = started();
    expect(sessionReducer(state, { type: "UNKNOWN_ACTION" } as unknown as SessionAction)).toBe(state);
  });
});

describe("뒤로 가기와 다시 하기", () => {
  it("BACK은 직전 단계로 가고 이미 제출한 응답을 보존한다", () => {
    let state = started();
    for (let index = 0; index < 5; index += 1) {
      state = advance(submit(state, state.flowIndex, CORRECT_BY_FLOW[index]));
    }
    expect(state.step).toBe("EQUIVALENCE");
    state = sessionReducer(state, { type: "GO_BACK", revision: state.revision });
    expect(state.step).toBe("COMPARE");
    expect(state.missionIndex).toBe(3);
    expect(state.flowIndex).toBe(4);
    expect(state.results[0]?.status).toBe("accepted");
    expect(state.results[3]?.attempts).toHaveLength(1);
  });

  it("BACK을 반복하면 INTRO까지 갈 수 있다", () => {
    let state = started();
    state = submit(state, 0, CORRECT_BY_FLOW[0]);
    state = advance(state);
    state = sessionReducer(state, { type: "GO_BACK", revision: state.revision });
    state = sessionReducer(state, { type: "GO_BACK", revision: state.revision });
    expect(state.step).toBe("INTRO");
    expect(state.results[0]?.status).toBe("accepted");
  });
});

describe("완료와 재시작", () => {
  it("일곱 단계를 모두 마치면 REPORT에 도착한다", () => {
    const state = completeAll(started());
    expect(state.step).toBe("REPORT");
    expect(state.flowIndex).toBe(FLOW_STATIONS.length);
    expect(state.results.every((result) => result?.status === "accepted")).toBe(true);
  });

  it("COMPLETE 이후에는 응답을 바꿀 수 없고 뒤로도 갈 수 없다", () => {
    let state = completeAll(started());
    const locked = state;
    state = submit(state, FLOW_STATIONS.length, CORRECT_BY_FLOW[0]);
    expect(state).toBe(locked);
    state = sessionReducer(state, { type: "GO_BACK", revision: state.revision });
    expect(state).toBe(locked);
  });

  it("RESTART_CONFIRMED는 응답을 모두 비운 새 초기 상태를 만든다", () => {
    const state = completeAll(started());
    const fresh = sessionReducer(state, { type: "RESTART_CONFIRMED" });
    expect(fresh).not.toBe(state);
    expect(fresh.step).toBe("INTRO");
    expect(fresh.revision).toBe(0);
    expect(fresh.results.every((result) => result === undefined)).toBe(true);
    expect(fresh).toEqual(createInitialSessionState());
  });
});
