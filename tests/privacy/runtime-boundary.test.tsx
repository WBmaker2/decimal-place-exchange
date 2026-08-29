import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { App } from "../../src/app/App";

// 런타임 경계: 외부 요청과 브라우저 저장은 0건이어야 한다(계획 §11).
const networkCalls: string[] = [];
const cookieWrites: string[] = [];
const storageTouches: string[] = [];

function installBoundaries() {
  const blocked = (api: string) => () => {
    networkCalls.push(api);
    throw new Error(`${api}은 이 앱에서 사용하지 않는다`);
  };
  window.fetch = blocked("fetch");
  window.XMLHttpRequest = class {
    open(_: string, url: string) {
      networkCalls.push(`XHR:${url}`);
      throw new Error("XMLHttpRequest은 이 앱에서 사용하지 않는다");
    }
    send() {
      throw new Error("XMLHttpRequest은 이 앱에서 사용하지 않는다");
    }
  } as unknown as typeof XMLHttpRequest;
  window.WebSocket = blocked("WebSocket") as unknown as typeof WebSocket;
  window.EventSource = blocked("EventSource") as unknown as typeof EventSource;
  Object.defineProperty(window.navigator, "sendBeacon", {
    configurable: true,
    value: blocked("sendBeacon"),
  });
  Object.defineProperty(window, "localStorage", {
    configurable: true,
    get() {
      storageTouches.push("localStorage");
      throw new Error("localStorage 사용 금지");
    },
  });
  Object.defineProperty(window, "sessionStorage", {
    configurable: true,
    get() {
      storageTouches.push("sessionStorage");
      throw new Error("sessionStorage 사용 금지");
    },
  });
  Object.defineProperty(window, "indexedDB", {
    configurable: true,
    get() {
      storageTouches.push("indexedDB");
      throw new Error("indexedDB 사용 금지");
    },
  });
  Object.defineProperty(document, "cookie", {
    configurable: true,
    get() {
      storageTouches.push("cookie:read");
      return "";
    },
    set(value: string) {
      cookieWrites.push(value);
    },
  });
}

afterEach(() => {
  networkCalls.length = 0;
  cookieWrites.length = 0;
  storageTouches.length = 0;
});

async function completeSession(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "활동 시작하기" }));

  // 관찰: 0.7
  await user.click(screen.getByRole("button", { name: "0.7" }));
  await user.click(screen.getByRole("button", { name: "답 확인하기" }));
  await user.click(screen.getByRole("button", { name: "다음 단계로" }));

  // 예측: 1
  await user.click(screen.getByRole("button", { name: "1" }));
  await user.click(screen.getByRole("button", { name: "답 확인하기" }));
  await user.click(screen.getByRole("button", { name: "다음 단계로" }));

  // 교환: 열 개 모두 선택
  const tenthsBox = screen.getByRole("group", { name: "십분의 일 자리 상자" });
  for (const piece of within(tenthsBox).getAllByRole("button", { name: "0.1 조각" })) {
    await user.click(piece);
  }
  await user.click(screen.getByRole("button", { name: "열 개 교환하기" }));
  await user.click(screen.getByRole("button", { name: "다음 단계로" }));

  // 소수로 쓰기: 0.1 세 개 + 0.01 네 개 배치 후 0.34
  const tray = screen.getByRole("group", { name: "조각 궤짝" });
  for (let index = 0; index < 3; index += 1) {
    await user.click(within(tray).getAllByRole("button", { name: "0.1 조각" })[0]);
    await user.click(screen.getByRole("button", { name: "십분의 일 자리(0.1)에 놓기" }));
  }
  for (let index = 0; index < 4; index += 1) {
    await user.click(within(tray).getAllByRole("button", { name: "0.01 조각" })[0]);
    await user.click(screen.getByRole("button", { name: "백분의 일 자리(0.01)에 놓기" }));
  }
  await user.click(screen.getByRole("button", { name: "0.34" }));
  await user.click(screen.getByRole("button", { name: "답 확인하기" }));
  await user.click(screen.getByRole("button", { name: "다음 단계로" }));

  // 비교: 0.7 > 0.65
  await user.click(screen.getByRole("button", { name: "0.7가 더 커요" }));
  await user.click(screen.getByRole("button", { name: /백분의 하나 조각으로 세면 70개와 65개/ }));
  await user.click(screen.getByRole("button", { name: "값 비교 확인" }));
  await user.click(screen.getByRole("button", { name: "다음 단계로" }));

  // 같은 값: 0.4 = 0.40
  await user.click(screen.getByRole("button", { name: "둘은 같아요" }));
  await user.click(screen.getByRole("button", { name: /마흔 개/ }));
  await user.click(screen.getByRole("button", { name: "값 비교 확인" }));
  await user.click(screen.getByRole("button", { name: "다음 단계로" }));

  // 순서와 짝
  const cards = screen.getByRole("group", { name: "값 카드" });
  await user.click(within(cards).getByRole("button", { name: "1.2" }));
  await user.click(within(cards).getByRole("button", { name: "1.20" }));
  await user.click(screen.getByRole("button", { name: "작은 값부터 순서 정하기" }));
  await user.click(within(cards).getByRole("button", { name: "1.02" }));
  await user.click(within(cards).getByRole("button", { name: "1.2" }));
  await user.click(within(cards).getByRole("button", { name: "1.20" }));
  await user.click(screen.getByRole("button", { name: "답 확인하기" }));
  await user.click(screen.getByRole("button", { name: "기록 보기" }));

  expect(screen.getByRole("heading", { level: 1, name: "교환 기록" })).toBeInTheDocument();
}

describe("런타임 경계", () => {
  it("전체 학습 흐름에서 외부 요청과 브라우저 저장이 0건이다", async ({}) => {
    installBoundaries();
    const user = userEvent.setup();
    render(<App />);
    await completeSession(user);
    expect(networkCalls).toEqual([]);
    expect(cookieWrites).toEqual([]);
    expect(storageTouches).toEqual([]);
  });

  it("새로고침 없이 다시 시작해도 저장이 발생하지 않는다", async () => {
    installBoundaries();
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "활동 시작하기" }));
    await user.click(screen.getByRole("button", { name: "처음부터 다시 하기" }));
    await user.click(
      within(screen.getByRole("dialog", { name: "처음부터 다시 할까요?" })).getByRole("button", {
        name: "네, 처음부터 할게요",
      }),
    );
    expect(screen.getByRole("button", { name: "활동 시작하기" })).toBeInTheDocument();
    expect(networkCalls).toEqual([]);
    expect(storageTouches).toEqual([]);
  });
});
