import { MISSIONS } from "../content/missions";
import { evaluateResponse } from "../domain/decimalModel";
import type { LearnerResponse, MissionId, SessionStep, StationResult } from "../domain/types";

export interface StationSpec {
  readonly step: SessionStep;
  readonly missionIndex: number;
}

/** 계획 §3 학습 흐름의 전이표. EQUIVALENCE는 두 미션을 순서대로 거친다. */
export const FLOW_STATIONS: readonly StationSpec[] = [
  { step: "OBSERVE", missionIndex: 0 },
  { step: "PREDICT", missionIndex: 1 },
  { step: "EXCHANGE", missionIndex: 1 },
  { step: "WRITE", missionIndex: 2 },
  { step: "COMPARE", missionIndex: 3 },
  { step: "EQUIVALENCE", missionIndex: 4 },
  { step: "EQUIVALENCE", missionIndex: 5 },
];

export interface SessionState {
  readonly step: SessionStep;
  readonly flowIndex: number; // -1 = INTRO, 0..FLOW_STATIONS.length-1 = 단계, FLOW_STATIONS.length = REPORT
  readonly missionIndex: number; // 활성 미션, INTRO와 REPORT에서는 -1
  readonly results: readonly (StationResult | undefined)[];
  readonly awaitingFeedback: boolean;
  readonly revision: number;
}

export type SessionAction =
  | { type: "START" }
  | { type: "SUBMIT_RESPONSE"; flowIndex: number; missionId: MissionId; response: LearnerResponse; revision: number }
  | { type: "REQUEST_RETRY"; flowIndex: number; revision: number }
  | { type: "CONTINUE"; flowIndex: number; revision: number }
  | { type: "GO_BACK"; revision: number }
  | { type: "RESTART_CONFIRMED" }
  | { type: "RESTART_REQUEST" };

export function createInitialSessionState(): SessionState {
  return {
    step: "INTRO",
    flowIndex: -1,
    missionIndex: -1,
    results: FLOW_STATIONS.map(() => undefined),
    awaitingFeedback: false,
    revision: 0,
  };
}

export function stationSpec(flowIndex: number): StationSpec | undefined {
  return FLOW_STATIONS[flowIndex];
}

export function missionOfStation(spec: StationSpec) {
  const mission = MISSIONS[spec.missionIndex];
  if (!mission) throw new Error(`전이표의 미션 인덱스가 잘못되었습니다: ${spec.missionIndex}`);
  return mission;
}

interface Guarded {
  readonly ok: true;
}

function guard(state: SessionState, flowIndex: number | undefined, revision: number): Guarded | null {
  if (revision !== state.revision) return null;
  if (flowIndex !== undefined && flowIndex !== state.flowIndex) return null;
  return { ok: true };
}

function stationAt(state: SessionState): StationSpec | null {
  const spec = stationSpec(state.flowIndex);
  return spec ?? null;
}

function withStep(state: SessionState, flowIndex: number): SessionState {
  const spec = stationSpec(flowIndex);
  if (!spec && flowIndex !== -1) {
    // 정의된 단계가 아니면 REPORT(완료)다.
    return { ...state, flowIndex, step: "REPORT", missionIndex: -1, awaitingFeedback: false, revision: state.revision + 1 };
  }
  return {
    ...state,
    flowIndex,
    step: spec ? spec.step : "INTRO",
    missionIndex: spec ? spec.missionIndex : -1,
    awaitingFeedback: false,
    revision: state.revision + 1,
  };
}

function resultAt(state: SessionState, flowIndex: number): StationResult | undefined {
  return state.results[flowIndex];
}

function replaceResult(state: SessionState, flowIndex: number, result: StationResult): SessionState {
  const results = state.results.slice();
  results[flowIndex] = result;
  return { ...state, results };
}

/** 현재 단계의 미션에 대한 학생 응답을 판정해 기록한다. */
function handleSubmit(state: SessionState, action: Extract<SessionAction, { type: "SUBMIT_RESPONSE" }>): SessionState {
  if (!guard(state, action.flowIndex, action.revision)) return state;
  const spec = stationAt(state);
  if (!spec) return state; // INTRO나 REPORT에서는 응답을 받지 않는다(완료 뒤 수정 금지).
  const mission = missionOfStation(spec);
  if (mission.id !== action.missionId) return state;
  const existing = resultAt(state, state.flowIndex);
  if (existing?.status === "accepted") return state; // 완료한 단계의 답은 바꾸지 못한다.
  if (state.awaitingFeedback) return state;

  const evaluation = evaluateResponse(mission, action.response);
  const attempts = [...(existing?.attempts ?? []), { response: action.response, evaluation }];
  if (attempts.length > 2) return state; // 수정 기회는 한 번뿐이다.

  const status = evaluation.accepted ? "accepted" : attempts.length >= 2 ? "deferred" : "in-progress";
  const next = replaceResult(state, state.flowIndex, { missionId: mission.id, attempts, status });
  return { ...next, awaitingFeedback: true, revision: state.revision + 1 };
}

/** 첫 응답이 오답이었을 때 한 번의 수정 기회를 연다. */
function handleRetry(state: SessionState, action: Extract<SessionAction, { type: "REQUEST_RETRY" }>): SessionState {
  if (!guard(state, action.flowIndex, action.revision)) return state;
  const existing = resultAt(state, state.flowIndex);
  if (!state.awaitingFeedback || !existing) return state;
  if (existing.attempts.length !== 1 || existing.attempts[0].evaluation.accepted) return state;
  return { ...state, awaitingFeedback: false, revision: state.revision + 1 };
}

/** 피드백 확인 뒤 다음 단계로 이동한다. 응답 없이는 이동하지 않는다. */
function handleContinue(state: SessionState, action: Extract<SessionAction, { type: "CONTINUE" }>): SessionState {
  if (!guard(state, action.flowIndex, action.revision)) return state;
  const existing = resultAt(state, state.flowIndex);
  if (!existing || existing.attempts.length === 0) return state;
  let withResult = state;
  if (existing.status === "in-progress") {
    // 수정 기회를 남긴 채 넘어가면 판단 보류가 정식 결과가 된다.
    withResult = replaceResult(state, state.flowIndex, { ...existing, status: "deferred" });
  }
  return withStep(withResult, state.flowIndex + 1);
}

/** 뒤로 가기는 제출된 응답을 보존한다. INTRO와 REPORT(완료)에서는 동작하지 않는다. */
function handleBack(state: SessionState, _action: Extract<SessionAction, { type: "GO_BACK" }>): SessionState {
  if (state.flowIndex < 0 || state.flowIndex >= FLOW_STATIONS.length) return state;
  return withStep(state, state.flowIndex - 1);
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case "START":
      if (state.step !== "INTRO") return state;
      return withStep(state, 0);
    case "SUBMIT_RESPONSE":
      return handleSubmit(state, action);
    case "REQUEST_RETRY":
      return handleRetry(state, action);
    case "CONTINUE":
      return handleContinue(state, action);
    case "GO_BACK":
      return handleBack(state, action);
    case "RESTART_CONFIRMED":
      return createInitialSessionState();
    case "RESTART_REQUEST":
      return state; // 확인 대화상자는 UI가 관리하고, 확인 시 RESTART_CONFIRMED를 받는다.
    default:
      return state;
  }
}
