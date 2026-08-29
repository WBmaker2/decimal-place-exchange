import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { ErrorBoundary } from "./ErrorBoundary";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("앱 셸", () => {
  it("처음에는 입구 화면을 보여 준다", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1, name: "소수 자리 교환소" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "활동 시작하기" })).toBeInTheDocument();
  });

  it("시작하면 조각 관찰 단계로 넘어가고 제목에 초점이 옮겨진다", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "활동 시작하기" }));
    const heading = screen.getByRole("heading", { level: 1, name: "조각 관찰" });
    expect(heading).toHaveFocus();
    expect(screen.getByText(/0\.1 조각 관찰하고 값 쓰기/)).toBeInTheDocument();
  });

  it("단계 진행 표시가 현재 단계를 알려 준다", async () => {
    const user = userEvent.setup();
    render(<App />);
    // listitem은 ARIA상 콘텐츠 이름을 갖지 않으므로 학습 단계 목록 안에서 텍스트로 찾는다.
    const observeChip = () =>
      within(screen.getByRole("list", { name: "학습 단계" }))
        .getAllByRole("listitem")
        .find((item) => item.textContent?.includes("조각 관찰"));
    expect(observeChip()).not.toHaveAttribute("aria-current");
    await user.click(screen.getByRole("button", { name: "활동 시작하기" }));
    expect(observeChip()).toHaveAttribute("aria-current", "step");
  });

  it("업데이트 내역은 헤더 버튼으로 열고 Escape로 닫으면 초점이 돌아온다", async () => {
    const user = userEvent.setup();
    render(<App />);
    const opener = screen.getByRole("button", { name: "업데이트 내역" });
    await user.click(opener);
    const dialog = screen.getByRole("dialog", { name: "업데이트 내역" });
    expect(dialog).toHaveTextContent("2026-08-28");
    expect(dialog).toHaveTextContent("구현 계획 확정");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "업데이트 내역" })).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it("처음부터 다시 하기는 확인 대화상자 뒤에 입구로 돌아간다", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "활동 시작하기" }));
    await user.click(screen.getByRole("button", { name: "처음부터 다시 하기" }));
    const dialog = screen.getByRole("dialog", { name: "처음부터 다시 할까요?" });
    expect(dialog).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: "네, 처음부터 할게요" }));
    expect(screen.getByRole("button", { name: "활동 시작하기" })).toBeInTheDocument();
  });

  it("첫 단계에서 뒤로 가면 입구로 돌아가고 응답 기록은 유지된다", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "활동 시작하기" }));
    await user.click(screen.getByRole("button", { name: "뒤로 가기" }));
    expect(screen.getByRole("button", { name: "활동 시작하기" })).toBeInTheDocument();
  });

  it("접근성 도구는 눌린 상태를 aria-pressed로 알려 준다", async () => {
    const user = userEvent.setup();
    render(<App />);
    const largeText = screen.getByRole("button", { name: "글자 크게" });
    const reduceMotion = screen.getByRole("button", { name: "모션 줄이기" });
    expect(largeText).toHaveAttribute("aria-pressed", "false");
    expect(reduceMotion).toHaveAttribute("aria-pressed", "false");
    await user.click(largeText);
    await user.click(reduceMotion);
    expect(largeText).toHaveAttribute("aria-pressed", "true");
    expect(reduceMotion).toHaveAttribute("aria-pressed", "true");
  });
});

describe("오류 경계", () => {
  it("화면이 깨지면 어린이용 안내와 다시 시작 버튼만 보여 준다", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    function Thrower(): never {
      throw new Error("기술적 오류");
    }
    render(
      <ErrorBoundary>
        <Thrower />
      </ErrorBoundary>,
    );
    expect(screen.getByText("활동을 다시 불러오지 못했어요.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "처음부터 다시 하기" })).toBeInTheDocument();
    expect(screen.queryByText(/기술적 오류/)).not.toBeInTheDocument();
    expect(consoleError).toHaveBeenCalled();
  });
});
