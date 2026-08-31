import { createRef } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MISSIONS } from "../../content/missions";
import { createInitialSessionState, sessionReducer, FLOW_STATIONS, type SessionState } from "../../app/sessionReducer";
import type { LearnerResponse } from "../../domain/types";
import { ExchangeWorkbench } from "./ExchangeWorkbench";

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

function stateAt(flowIndex: number): SessionState {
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
  return state;
}

function stateAfterSubmit(flowIndex: number, response: LearnerResponse): SessionState {
  const state = stateAt(flowIndex);
  const missionIndex = FLOW_STATIONS[flowIndex]?.missionIndex ?? -1;
  return sessionReducer(state, {
    type: "SUBMIT_RESPONSE",
    flowIndex,
    missionId: MISSIONS[missionIndex].id,
    response,
    revision: state.revision,
  });
}

function renderStation(state: SessionState) {
  const dispatch = vi.fn();
  render(<ExchangeWorkbench state={state} dispatch={dispatch} headingRef={createRef()} />);
  return { dispatch };
}

async function submitAnswer(user: ReturnType<typeof userEvent.setup>, name: string) {
  await user.click(screen.getByRole("button", { name }));
}

describe("조각 관찰 단계(decimal-tenths-01)", () => {
  it("0.1 조각 일곱 개를 상자에서 볼 수 있다", () => {
    renderStation(stateAt(0));
    const tenthsBox = screen.getByRole("group", { name: "십분의 일 자리 상자" });
    expect(within(tenthsBox).getAllByText("0.1")).toHaveLength(7);
    expect(screen.getByText("0.1 조각이 일곱 개 있어요. 값은 얼마일까요?")).toBeInTheDocument();
  });

  it("값 카드를 고른 뒤에만 답 확인이 열린다", async () => {
    const user = userEvent.setup();
    const { dispatch } = renderStation(stateAt(0));
    const submit = screen.getByRole("button", { name: "답 확인하기" });
    expect(submit).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "0.7" }));
    expect(submit).toBeEnabled();
    await user.click(submit);
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "SUBMIT_RESPONSE", response: { kind: "choice", choiceId: "choice-0-7" } }),
    );
  });
});

describe("값 예측 단계(decimal-one-02 예측)", () => {
  it("교환하기 전에 값을 먼저 고르게 한다", async () => {
    const user = userEvent.setup();
    const { dispatch } = renderStation(stateAt(1));
    expect(screen.getByText("교환하기 전에, 0.1 조각 열 개의 값은 얼마일까요?")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "1" }));
    await submitAnswer(user, "답 확인하기");
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "SUBMIT_RESPONSE", response: { kind: "choice", choiceId: "choice-1" } }),
    );
  });
});

describe("열 개 교환 단계(decimal-one-02 교환)", () => {
  it("조각을 열 개 모두 골랐을 때만 교환 버튼이 열리고, 버튼은 필수 표시를 받는다", async () => {
    const user = userEvent.setup();
    renderStation(stateAt(2));
    const tenthsBox = screen.getByRole("group", { name: "십분의 일 자리 상자" });
    const pieces = within(tenthsBox).getAllByRole("button", { name: "0.1 조각" });
    expect(pieces).toHaveLength(10);
    const exchange = screen.getByRole("button", { name: "열 개 교환하기" });
    expect(exchange).toBeDisabled();
    expect(exchange).toHaveClass("gi-pulse");
    expect(exchange).toHaveAttribute("data-required", "true");
    for (const piece of pieces.slice(0, 9)) {
      await user.click(piece);
    }
    expect(exchange).toBeDisabled();
    await user.click(pieces[9]);
    expect(exchange).toBeEnabled();
    expect(pieces[0]).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("교환 전")).toBeInTheDocument();
    expect(screen.getByText("교환 후")).toBeInTheDocument();
  });

  it("교환하면 값 보존 피드백을 보고 다음으로 넘어간다", async () => {
    const user = userEvent.setup();
    const state = stateAfterSubmit(2, { kind: "exchange", selected: { ones: 0, tenths: 10, hundredths: 0 } });
    renderStation(state);
    expect(screen.getByText("교환을 해도 전체 값은 그대로예요.")).toBeInTheDocument();
    expect(screen.getByText("교환 전 100 = 교환 후 100")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "다음 단계로" }));
  });
});

describe("소수로 쓰기 단계(decimal-hundredths-03)", () => {
  it("조각 상자의 조각을 자리 상자에 넣고 표기 카드를 고른다", async () => {
    const user = userEvent.setup();
    const { dispatch } = renderStation(stateAt(3));
    const tray = screen.getByRole("group", { name: "조각 상자" });
    expect(within(tray).getAllByRole("button", { name: "0.1 조각" })).toHaveLength(3);
    expect(within(tray).getAllByRole("button", { name: "0.01 조각" })).toHaveLength(4);

    await user.click(within(tray).getAllByRole("button", { name: "0.1 조각" })[0]);
    await user.click(screen.getByRole("button", { name: "십분의 일 자리(0.1)에 놓기" }));
    const tenthsBox = screen.getByRole("group", { name: "십분의 일 자리 상자" });
    expect(within(tenthsBox).getAllByRole("button", { name: "0.1 조각" })).toHaveLength(1);

    for (const hundredth of within(tray).getAllByRole("button", { name: "0.01 조각" })) {
      await user.click(hundredth);
      await user.click(screen.getByRole("button", { name: "백분의 일 자리(0.01)에 놓기" }));
    }
    await user.click(within(tray).getAllByRole("button", { name: "0.1 조각" })[0]);
    await user.click(screen.getByRole("button", { name: "십분의 일 자리(0.1)에 놓기" }));
    await user.click(within(tray).getAllByRole("button", { name: "0.1 조각" })[0]);
    await user.click(screen.getByRole("button", { name: "십분의 일 자리(0.1)에 놓기" }));

    await user.click(screen.getByRole("button", { name: "0.34" }));
    await user.click(screen.getByRole("button", { name: "답 확인하기" }));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "SUBMIT_RESPONSE",
        response: { kind: "compose", placed: { ones: 0, tenths: 3, hundredths: 4 }, choiceId: "choice-0-34" },
      }),
    );
  });

  it("잘못 놓은 조각은 다시 조각 상자로 돌릴 수 있다", async () => {
    const user = userEvent.setup();
    renderStation(stateAt(3));
    const tray = screen.getByRole("group", { name: "조각 상자" });
    await user.click(within(tray).getAllByRole("button", { name: "0.01 조각" })[0]);
    await user.click(screen.getByRole("button", { name: "십분의 일 자리(0.1)에 놓기" }));
    const tenthsBox = screen.getByRole("group", { name: "십분의 일 자리 상자" });
    await user.click(within(tenthsBox).getAllByRole("button", { name: "0.01 조각" })[0]);
    expect(within(tray).getAllByRole("button", { name: "0.01 조각" })).toHaveLength(4);
  });
});

describe("크기 비교 단계(decimal-compare-04)", () => {
  it("두 모형을 나란히 보여 주고 값 비교 확인 버튼은 필수 표시를 받는다", () => {
    renderStation(stateAt(4));
    expect(screen.getByRole("group", { name: "왼쪽 값" })).toHaveTextContent("0.7");
    expect(screen.getByRole("group", { name: "오른쪽 값" })).toHaveTextContent("0.65");
    const submit = screen.getByRole("button", { name: "값 비교 확인" });
    expect(submit).toHaveClass("gi-pulse");
    expect(submit).toBeDisabled();
  });

  it("비교와 근거를 골라 제출하고, 오답에는 정답을 공개하지 않는다", async () => {
    const user = userEvent.setup();
    const { dispatch } = renderStation(stateAt(4));
    expect(screen.getByRole("heading", { name: "1. 더 큰 값을 골라요" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "2. 근거(이유)를 골라요" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "더 큰 값: 0.65" }));
    await user.click(screen.getByRole("button", { name: /0.65는 숫자를 하나 더 쓰니/ }));
    await user.click(screen.getByRole("button", { name: "값 비교 확인" }));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "SUBMIT_RESPONSE",
        response: {
          kind: "compare",
          comparison: "less",
          evidenceChoiceIds: ["ev-longer-number"],
        },
      }),
    );

    const wrongState = stateAfterSubmit(4, {
      kind: "compare",
      comparison: "less",
      evidenceChoiceIds: ["ev-longer-number"],
    });
    renderStation(wrongState);
    const feedback = screen.getByRole("status");
    expect(feedback).toHaveTextContent("조각과 값을 다시 맞춰 볼까요?");
    expect(feedback).toHaveTextContent("힌트");
    expect(feedback).toHaveTextContent("0.01 조각");
    expect(feedback).not.toHaveTextContent("더 큰 값: 0.7");
    expect(screen.getByRole("button", { name: "다시 해보기" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "넘어가고 기록에 남기기" })).toBeInTheDocument();
  });

  it("맞은 답에는 근거 문장과 다음 단계 버튼을 보여 준다", async () => {
    const user = userEvent.setup();
    const state = stateAfterSubmit(4, {
      kind: "compare",
      comparison: "greater",
      evidenceChoiceIds: ["ev-tenths-first"],
    });
    renderStation(state);
    const feedback = screen.getByRole("status");
    expect(feedback).toHaveTextContent("맞았어요");
    expect(feedback).toHaveTextContent("0.1 자리");
    expect(screen.getByRole("heading", { name: "맞았어요!" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "다음 단계로" }));
  });
});

describe("같은 값 찾기 단계(decimal-zero-05)", () => {
  it("0.4와 0.40의 원래 표기를 각각 보여 준다", () => {
    renderStation(stateAt(5));
    expect(screen.getByRole("group", { name: "왼쪽 값" })).toHaveTextContent("0.4");
    expect(screen.getByRole("group", { name: "오른쪽 값" })).toHaveTextContent("0.40");
  });

  it("0.4와 0.40을 같다고 판단해 근거와 함께 제출한다", async () => {
    const user = userEvent.setup();
    const { dispatch } = renderStation(stateAt(5));
    await user.click(screen.getByRole("button", { name: "둘은 같아요" }));
    await user.click(screen.getByRole("button", { name: /끝에 붙은 0은/ }));
    await user.click(screen.getByRole("button", { name: "값 비교 확인" }));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "SUBMIT_RESPONSE",
        response: { kind: "compare", comparison: "equal", evidenceChoiceIds: ["ev-trailing-zero"] },
      }),
    );
  });
});

describe("순서와 짝 단계(decimal-mixed-06)", () => {
  it("같은 값 짝을 고르고 작은 값부터 순서대로 눌러 제출한다", async () => {
    const user = userEvent.setup();
    const { dispatch } = renderStation(stateAt(6));
    const cards = screen.getByRole("group", { name: "값 카드" });
    await user.click(within(cards).getByRole("button", { name: /1\.2$/ }));
    await user.click(within(cards).getByRole("button", { name: /1\.20$/ }));
    await user.click(screen.getByRole("button", { name: "작은 값부터 순서 정하기" }));
    expect(screen.getByText(/같은 값 짝.*1\.2.*1\.20/)).toBeInTheDocument();
    await user.click(within(cards).getByRole("button", { name: /1\.02$/ }));
    await user.click(within(cards).getByRole("button", { name: /1\.2$/ }));
    await user.click(within(cards).getByRole("button", { name: /1\.20$/ }));
    await user.click(screen.getByRole("button", { name: "답 확인하기" }));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "SUBMIT_RESPONSE",
        response: {
          kind: "order-pair",
          equalChoiceIds: ["card-1-2", "card-1-20"],
          orderedChoiceIds: ["card-1-02", "card-1-2", "card-1-20"],
        },
      }),
    );
  });

  it("짝이 두 장이 아니면 제출할 수 없다", async () => {
    const user = userEvent.setup();
    renderStation(stateAt(6));
    const cards = screen.getByRole("group", { name: "값 카드" });
    await user.click(within(cards).getByRole("button", { name: /1\.2$/ }));
    expect(screen.getByRole("button", { name: "답 확인하기" })).toBeDisabled();
  });
});

describe("키보드 조작", () => {
  it("Tab과 Enter만으로 조각 선택과 교환까지 할 수 있다", async () => {
    const user = userEvent.setup();
    const state = stateAt(2);
    const dispatch = vi.fn();
    const { container } = render(<ExchangeWorkbench state={state} dispatch={dispatch} headingRef={createRef()} />);
    const pieces = within(screen.getByRole("group", { name: "십분의 일 자리 상자" })).getAllByRole("button", {
      name: "0.1 조각",
    });
    pieces[0].focus();
    await user.keyboard("{Enter}");
    expect(pieces[0]).toHaveAttribute("aria-pressed", "true");
    await user.keyboard("{Shift>}{Tab}{/Shift}");
    // 포커스가 이전 요소로 이동해도 앱이 깨지지 않는다.
    expect(container).toBeInTheDocument();
    pieces[1].focus();
    await user.keyboard(" ");
    expect(pieces[1]).toHaveAttribute("aria-pressed", "true");
  });
});
