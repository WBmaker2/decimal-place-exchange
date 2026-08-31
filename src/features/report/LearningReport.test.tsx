import { createRef } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { MISSIONS } from "../../content/missions";
import { createInitialSessionState, sessionReducer, FLOW_STATIONS, type SessionState } from "../../app/sessionReducer";
import type { LearnerResponse } from "../../domain/types";
import { LearningReport } from "./LearningReport";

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

function runSession(responses: readonly LearnerResponse[]): SessionState {
  let state = sessionReducer(createInitialSessionState(), { type: "START" });
  for (let index = 0; index < FLOW_STATIONS.length; index += 1) {
    const missionIndex = FLOW_STATIONS[index]?.missionIndex ?? -1;
    state = sessionReducer(state, {
      type: "SUBMIT_RESPONSE",
      flowIndex: state.flowIndex,
      missionId: MISSIONS[missionIndex].id,
      response: responses[index],
      revision: state.revision,
    });
    if (state.awaitingFeedback && !state.results[state.flowIndex]?.attempts.at(-1)?.evaluation.accepted) {
      // 오답 뒤에는 한 번 고쳐 다시 답한다(테스트에서는 항상 정답으로 수정).
      state = sessionReducer(state, { type: "REQUEST_RETRY", flowIndex: state.flowIndex, revision: state.revision });
      state = sessionReducer(state, {
        type: "SUBMIT_RESPONSE",
        flowIndex: state.flowIndex,
        missionId: MISSIONS[missionIndex].id,
        response: CORRECT[index],
        revision: state.revision,
      });
    }
    state = sessionReducer(state, { type: "CONTINUE", flowIndex: state.flowIndex, revision: state.revision });
  }
  return state;
}

function missionRow(title: string) {
  const list = screen.getByRole("list", { name: "미션별 기록" });
  return within(list)
    .getAllByRole("listitem")
    .find((item) => item.textContent?.includes(title));
}

describe("교환 기록 화면", () => {
  it("핵심 개념 takeaway와 다음 학습 행동을 보여 준다", () => {
    render(<LearningReport state={runSession(CORRECT)} headingRef={createRef()} />);
    expect(screen.getByRole("heading", { name: "오늘 발견한 것" })).toBeInTheDocument();
    expect(screen.getByText("0.1 열 개는 1 한 개와 같은 값이에요.")).toBeInTheDocument();
    expect(screen.getByText("다음에 해 볼 일")).toBeInTheDocument();
  });

  it("여섯 미션의 최초 판단·근거·수정 결과를 보여 준다", () => {
    render(<LearningReport state={runSession(CORRECT)} headingRef={createRef()} />);
    const row = missionRow("0.1 조각 관찰하고 값 쓰기");
    expect(row).toBeDefined();
    expect(row).toHaveTextContent("처음에 맞혔어요");
    expect(row).toHaveTextContent("0.01 조각으로 바꿔 세면 70개예요.");
    const exchangeRow = missionRow("0.1 열 개를 1로 교환");
    expect(exchangeRow).toHaveTextContent("교환 전 100 = 교환 후 100");
  });

  it("오답 뒤 수정에 성공하면 수정 결과를 남긴다", () => {
    const responses: readonly LearnerResponse[] = [
      { kind: "choice", choiceId: "choice-0-07" }, // 첫 판단 오답 → 수정
      ...CORRECT.slice(1),
    ];
    render(<LearningReport state={runSession(responses)} headingRef={createRef()} />);
    const row = missionRow("0.1 조각 관찰하고 값 쓰기");
    expect(row).toHaveTextContent("처음에는 틀렸어요");
    expect(row).toHaveTextContent("다시 도전에서 맞혔어요");
  });

  it("수정 기회를 넘기면 판단 보류가 정식 결과로 남는다", () => {
    const responses: readonly LearnerResponse[] = [
      { kind: "choice", choiceId: "choice-0-07" },
      ...CORRECT.slice(1),
    ];
    let state = sessionReducer(createInitialSessionState(), { type: "START" });
    state = sessionReducer(state, {
      type: "SUBMIT_RESPONSE",
      flowIndex: 0,
      missionId: "decimal-tenths-01",
      response: responses[0],
      revision: state.revision,
    });
    state = sessionReducer(state, { type: "CONTINUE", flowIndex: 0, revision: state.revision });
    for (let index = 1; index < FLOW_STATIONS.length; index += 1) {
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
    render(<LearningReport state={state} headingRef={createRef()} />);
    const row = missionRow("0.1 조각 관찰하고 값 쓰기");
    expect(row).toHaveTextContent("다시 풀지 않고 다음으로 넘어갔어요.");
    expect(row).not.toHaveTextContent("판단 보류");
  });

  it("점수와 순위를 만들지 않는다", () => {
    const { container } = render(<LearningReport state={runSession(CORRECT)} headingRef={createRef()} />);
    expect(container.textContent).not.toMatch(/점수|순위|%\s*\d|\d\s*점/);
  });

  it("인쇄하기는 인쇄 대화상자를 열고, 다시 하기는 확인 뒤 세션을 비운다", async () => {
    const user = userEvent.setup();
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});
    const dispatch = vi.fn();
    render(<LearningReport state={runSession(CORRECT)} headingRef={createRef()} dispatch={dispatch} />);
    await user.click(screen.getByRole("button", { name: "인쇄하기" }));
    expect(printSpy).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "처음부터 다시 하기" }));
    await user.click(
      within(screen.getByRole("dialog", { name: "처음부터 다시 할까요?" })).getByRole("button", {
        name: "네, 처음부터 할게요",
      }),
    );
    expect(dispatch).toHaveBeenCalledWith({ type: "RESTART_CONFIRMED" });
  });

  it("이름이나 식별자 입력란이 없다", () => {
    const { container } = render(<LearningReport state={runSession(CORRECT)} headingRef={createRef()} />);
    expect(container.querySelectorAll("input, textarea")).toHaveLength(0);
    expect(container.textContent).not.toMatch(/이름|학번|반/);
  });
});

describe("인쇄용 CSS", () => {
  const css = readFileSync(join(process.cwd(), "src/features/report/print.css"), "utf8");

  it("A4 세로와 검정 글자·흰 배경을 보장한다", () => {
    expect(css).toContain("@page");
    expect(css).toContain("A4");
    expect(css).toMatch(/portrait/);
    expect(css).toMatch(/#000|black/);
    expect(css).toMatch(/#fff|white/);
  });

  it("제어 버튼과 화면 이동 요소를 숨긴다", () => {
    expect(css).toMatch(/display:\s*none/);
  });
});
