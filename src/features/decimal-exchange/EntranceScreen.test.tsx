import { createRef } from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MISSION_TITLES } from "../../content/missions";
import { EntranceScreen } from "./EntranceScreen";

describe("입구 화면", () => {
  it("학습 목표와 진행 방법을 한 문장씩 안내한다", () => {
    render(<EntranceScreen onStart={() => {}} headingRef={createRef()} />);
    expect(screen.getByRole("heading", { level: 1, name: "소수 자리 교환소" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "밝은 교환 창구와 크기·무늬가 다른 조각을 담은 세 개의 자리 상자 그림" })).toBeInTheDocument();
    expect(screen.getByText("0.1 조각 열 개가 1이 되어요.")).toBeInTheDocument();
    expect(screen.getByText("0.01 조각 열 개가 0.1이 되어요.")).toBeInTheDocument();
    expect(screen.getByText("같은 값을 다른 모양으로 쓸 수 있어요.")).toBeInTheDocument();
    expect(screen.getByText("조각을 골라 열 개씩 바꾸고, 소수로 읽고, 크기를 비교해요.")).toBeInTheDocument();
  });

  it("여섯 개 미션 제목을 순서대로 보여 준다", () => {
    render(<EntranceScreen onStart={() => {}} headingRef={createRef()} />);
    const list = screen.getByRole("list", { name: "오늘의 미션 6개" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(6);
    for (const [index, title] of Object.values(MISSION_TITLES).entries()) {
      expect(items[index]).toHaveTextContent(title);
    }
  });

  it("예상 시간과 저장하지 않는다는 안내를 보여 준다", () => {
    render(<EntranceScreen onStart={() => {}} headingRef={createRef()} />);
    expect(screen.getByText("예상 시간: 15~25분")).toBeInTheDocument();
    expect(screen.getByText("이 활동은 답을 저장하지 않아요. 새로고침하면 지금까지 한 일이 사라져요.")).toBeInTheDocument();
  });

  it("시작 버튼은 클릭과 Enter·Space로 동작한다", async () => {
    const user = userEvent.setup();
    const onStart = vi.fn();
    render(<EntranceScreen onStart={onStart} headingRef={createRef()} />);
    const start = screen.getByRole("button", { name: "활동 시작하기" });
    await user.click(start);
    expect(onStart).toHaveBeenCalledTimes(1);
    start.focus();
    await user.keyboard("{Enter}");
    expect(onStart).toHaveBeenCalledTimes(2);
    start.focus();
    await user.keyboard(" ");
    expect(onStart).toHaveBeenCalledTimes(3);
  });
});
