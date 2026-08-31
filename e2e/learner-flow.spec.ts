import { expect, test, type Page } from "@playwright/test";

// GitHub Pages 하위 경로에서 동작하도록 page.goto("./")를 사용한다.
test.beforeEach(async ({ page }) => {
  await page.goto("./");
});

async function advance(page: Page) {
  await page.getByRole("button", { name: "다음 단계로" }).click();
}

test("0.1 조각 일곱 개를 0.7로 나타낸다", async ({ page }) => {
  await page.getByRole("button", { name: "활동 시작하기" }).click();
  await expect(page.getByRole("heading", { name: "조각 관찰" })).toBeVisible();
  const tenthsBox = page.getByRole("group", { name: "십분의 일 자리 상자" });
  await expect(tenthsBox.getByText("0.1", { exact: true })).toHaveCount(7);
  await page.getByRole("button", { name: "0.7", exact: true }).click();
  await page.getByRole("button", { name: "답 확인하기" }).click();
  await expect(page.getByRole("status")).toContainText("맞았어요");
});

test("0.1 열 개를 1로 교환하고 값 보존을 확인한다", async ({ page }) => {
  await page.getByRole("button", { name: "활동 시작하기" }).click();
  await page.getByRole("button", { name: "0.7", exact: true }).click();
  await page.getByRole("button", { name: "답 확인하기" }).click();
  await advance(page);

  await page.getByRole("button", { name: "1", exact: true }).click();
  await page.getByRole("button", { name: "답 확인하기" }).click();
  await advance(page);

  const exchange = page.getByRole("button", { name: "열 개 교환하기" });
  await expect(exchange).toBeDisabled();
  const pieces = page.getByRole("group", { name: "십분의 일 자리 상자" }).getByRole("button", { name: "0.1 조각" });
  await expect(pieces).toHaveCount(10);
  for (const piece of await pieces.all()) {
    await piece.click();
  }
  await expect(exchange).toBeEnabled();
  await exchange.click({ force: true });
  await expect(page.getByRole("status")).toContainText("교환 전 100 = 교환 후 100");
});

test("0.34를 0.1 세 개와 0.01 네 개로 구성한다", async ({ page }) => {
  await page.getByRole("button", { name: "활동 시작하기" }).click();
  // 관찰 → 예측
  await page.getByRole("button", { name: "0.7", exact: true }).click();
  await page.getByRole("button", { name: "답 확인하기" }).click();
  await advance(page);
  await page.getByRole("button", { name: "1", exact: true }).click();
  await page.getByRole("button", { name: "답 확인하기" }).click();
  await advance(page);
  // 교환(제출 확인이 곧 진행)
  const pieces = page
    .getByRole("group", { name: "십분의 일 자리 상자" })
    .getByRole("button", { name: "0.1 조각" });
  for (const piece of await pieces.all()) await piece.click();
  await page.getByRole("button", { name: "열 개 교환하기" }).click({ force: true });
  await advance(page);

  // 쓰기
  const tray = page.getByRole("group", { name: "조각 상자" });
  for (let index = 0; index < 3; index += 1) {
    await tray.getByRole("button", { name: "0.1 조각" }).first().click();
    await page.getByRole("button", { name: "십분의 일 자리(0.1)에 놓기" }).click();
  }
  for (let index = 0; index < 4; index += 1) {
    await tray.getByRole("button", { name: "0.01 조각" }).first().click();
    await page.getByRole("button", { name: "백분의 일 자리(0.01)에 놓기" }).click();
  }
  await page.getByRole("button", { name: "0.34" }).click();
  await page.getByRole("button", { name: "답 확인하기" }).click();
  await expect(page.getByRole("status")).toContainText("맞았어요");
});

test("0.7 > 0.65와 1.02 < 1.2 = 1.20을 비교하고 오답엔 수정 기회를 준다", async ({ page }) => {
  test.setTimeout(90_000);
  await completeCompareAndEquivalence(page);
  await expect(page.getByRole("heading", { name: "교환 기록" })).toBeVisible();
  const rows = page.getByRole("list", { name: "미션별 기록" }).locator(":scope > li");
  await expect(rows).toHaveCount(6);
  await expect(page.getByText("이 활동은 기록을 저장하지 않아요")).toBeVisible();
  // 오답 후 수정한 미션의 기록
  await expect(page.getByText("처음에는 틀렸어요")).toHaveCount(1);
  await expect(page.getByText("다시 도전에서 맞혔어요.")).toHaveCount(1);
});

async function completeCompareAndEquivalence(page: Page) {
  await page.getByRole("button", { name: "활동 시작하기" }).click();
  // 관찰 → 예측 → 교환 → 쓰기까지 진행
  await page.getByRole("button", { name: "0.7", exact: true }).click();
  await page.getByRole("button", { name: "답 확인하기" }).click();
  await advance(page);
  await page.getByRole("button", { name: "1", exact: true }).click();
  await page.getByRole("button", { name: "답 확인하기" }).click();
  await advance(page);
  const pieces = page.getByRole("group", { name: "십분의 일 자리 상자" }).getByRole("button", { name: "0.1 조각" });
  for (const piece of await pieces.all()) await piece.click();
  await page.getByRole("button", { name: "열 개 교환하기" }).click({ force: true });
  await advance(page);
  const tray = page.getByRole("group", { name: "조각 상자" });
  for (let index = 0; index < 3; index += 1) {
    await tray.getByRole("button", { name: "0.1 조각" }).first().click();
    await page.getByRole("button", { name: "십분의 일 자리(0.1)에 놓기" }).click();
  }
  for (let index = 0; index < 4; index += 1) {
    await tray.getByRole("button", { name: "0.01 조각" }).first().click();
    await page.getByRole("button", { name: "백분의 일 자리(0.01)에 놓기" }).click();
  }
  await page.getByRole("button", { name: "0.34" }).click();
  await page.getByRole("button", { name: "답 확인하기" }).click();
  await advance(page);

  // 비교: 자릿수 오개념으로 먼저 오답 → 수정 기회로 정답
  await page.getByRole("button", { name: "더 큰 값: 0.65" }).click();
  await page.getByRole("button", { name: /0.65는 숫자를 하나 더 쓰니/ }).click();
  await page.getByRole("button", { name: "값 비교 확인" }).click({ force: true });
  await expect(page.getByRole("status")).toContainText("아직이에요");
  await page.getByRole("button", { name: "다시 해보기" }).click();
  await page.getByRole("button", { name: "더 큰 값: 0.7" }).click();
  await page.getByRole("button", { name: /백분의 하나 조각으로 세면 70개와 65개/ }).click();
  await page.getByRole("button", { name: "값 비교 확인" }).click({ force: true });
  await advance(page);

  // 같은 값: 0.4 = 0.40
  await page.getByRole("button", { name: "둘은 같아요" }).click();
  await page.getByRole("button", { name: /마흔 개/ }).click();
  await page.getByRole("button", { name: "값 비교 확인" }).click({ force: true });
  await advance(page);

  // 순서와 짝: 1.02 < 1.2 = 1.20
  const cards = page.getByRole("group", { name: "값 카드" });
  await cards.getByRole("button", { name: "1.2", exact: true }).click();
  await cards.getByRole("button", { name: "1.20", exact: true }).click();
  await page.getByRole("button", { name: "작은 값부터 순서 정하기" }).click();
  await cards.getByRole("button", { name: "1.02", exact: true }).click();
  await cards.getByRole("button", { name: "1.2", exact: true }).click();
  await cards.getByRole("button", { name: "1.20", exact: true }).click();
  await page.getByRole("button", { name: "답 확인하기" }).click();
  await page.getByRole("button", { name: "기록 보기" }).click();
}
