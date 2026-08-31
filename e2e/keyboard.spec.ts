import { expect, test, type Page } from "@playwright/test";

// 마우스·터치 클릭 없이 키보드만으로 완주한다: focus + Enter/Space.
test.beforeEach(async ({ page }) => {
  await page.goto("./");
});

async function pressOn(page: Page, locator: ReturnType<Page["getByRole"]>, key: "Enter" | " ") {
  await locator.focus();
  await page.keyboard.press(key);
}

test("키보드만으로 조각 선택·교환·표기 선택을 완료한다", async ({ page }) => {
  await pressOn(page, page.getByRole("button", { name: "활동 시작하기" }), "Enter");

  // 조각 관찰: 0.7 카드 선택(Enter) 후 제출
  await pressOn(page, page.getByRole("button", { name: "0.7", exact: true }), "Enter");
  await expect(page.getByRole("button", { name: "0.7", exact: true })).toHaveAttribute("aria-pressed", "true");
  await pressOn(page, page.getByRole("button", { name: "답 확인하기" }), "Enter");
  await pressOn(page, page.getByRole("button", { name: "다음 단계로" }), "Enter");

  // 값 예측: 1 선택 후 제출
  await pressOn(page, page.getByRole("button", { name: "1", exact: true }), "Enter");
  await pressOn(page, page.getByRole("button", { name: "답 확인하기" }), "Enter");
  await pressOn(page, page.getByRole("button", { name: "다음 단계로" }), "Enter");

  // 교환 단계: 조각 열 개를 Enter/Space로 선택
  const pieces = page.getByRole("group", { name: "십분의 일 자리 상자" }).getByRole("button", { name: "0.1 조각" });
  await expect(pieces).toHaveCount(10);
  for (let index = 0; index < 10; index += 1) {
    await pressOn(page, pieces.nth(index), index % 2 === 0 ? "Enter" : " ");
  }
  const exchange = page.getByRole("button", { name: "열 개 교환하기" });
  await expect(exchange).toBeEnabled();
  await exchange.focus();
  await page.keyboard.press("Enter");
  await pressOn(page, page.getByRole("button", { name: "다음 단계로" }), "Enter");

  // 소수로 쓰기: 조각 배치와 표기 선택도 키보드로
  const tray = page.getByRole("group", { name: "조각 상자" });
  for (let index = 0; index < 3; index += 1) {
    await pressOn(page, tray.getByRole("button", { name: "0.1 조각" }).first(), "Enter");
    await pressOn(page, page.getByRole("button", { name: "십분의 일 자리(0.1)에 놓기" }), "Enter");
  }
  for (let index = 0; index < 4; index += 1) {
    await pressOn(page, tray.getByRole("button", { name: "0.01 조각" }).first(), "Enter");
    await pressOn(page, page.getByRole("button", { name: "백분의 일 자리(0.01)에 놓기" }), "Enter");
  }
  await pressOn(page, page.getByRole("button", { name: "0.34" }), "Enter");
  await pressOn(page, page.getByRole("button", { name: "답 확인하기" }), "Enter");
  await pressOn(page, page.getByRole("button", { name: "다음 단계로" }), "Enter");

  // 비교 근거 선택도 키보드로
  await pressOn(page, page.getByRole("button", { name: "더 큰 값: 0.7" }), "Enter");
  await pressOn(page, page.getByRole("button", { name: /백분의 하나 조각으로 세면 70개와 65개/ }), "Enter");
  await expect(page.getByRole("button", { name: "값 비교 확인" })).toBeEnabled();
  await pressOn(page, page.getByRole("button", { name: "값 비교 확인" }), "Enter");
  await pressOn(page, page.getByRole("button", { name: "다음 단계로" }), "Enter");
  await expect(page.getByRole("heading", { name: "같은 값 찾기" })).toBeVisible();
});
