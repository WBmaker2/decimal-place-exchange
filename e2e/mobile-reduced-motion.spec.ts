import { expect, test } from "@playwright/test";

test.describe("320px 화면", () => {
  test.use({ viewport: { width: 320, height: 568 } });

  test("입구와 자리 상자에서 가로 넘침이 없다", async ({ page }) => {
    await page.goto("./");
    const overflowOf = () =>
      page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(await overflowOf()).toBeLessThanOrEqual(0);

    await page.getByRole("button", { name: "활동 시작하기" }).click();
    expect(await overflowOf()).toBeLessThanOrEqual(0);

    // 교환 단계(조각 10개)에서도 세로로 읽힌다
    await page.getByRole("button", { name: "0.7", exact: true }).click();
    await page.getByRole("button", { name: "답 확인하기" }).click();
    await page.getByRole("button", { name: "다음 단계로" }).click();
    await page.getByRole("button", { name: "1", exact: true }).click();
    await page.getByRole("button", { name: "답 확인하기" }).click();
    await page.getByRole("button", { name: "다음 단계로" }).click();
    expect(await overflowOf()).toBeLessThanOrEqual(0);
    await expect(page.getByRole("button", { name: "열 개 교환하기" })).toBeVisible();
  });
});

test.describe("375px 화면", () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test("가로 넘침이 없다", async ({ page }) => {
    await page.goto("./");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

test.describe("축소 모션", () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test("prefers-reduced-motion에서 맥박이 제거되고 필수 배지가 나타난다", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    await page.getByRole("button", { name: "활동 시작하기" }).click();
    await page.getByRole("button", { name: "0.7", exact: true }).click();
    await page.getByRole("button", { name: "답 확인하기" }).click();
    await page.getByRole("button", { name: "다음 단계로" }).click();
    await page.getByRole("button", { name: "1", exact: true }).click();
    await page.getByRole("button", { name: "답 확인하기" }).click();
    await page.getByRole("button", { name: "다음 단계로" }).click();

    const exchange = page.getByRole("button", { name: "열 개 교환하기" });
    await expect(exchange).toHaveCSS("animation-name", "none");
    // "필수" 배지는 ::after 가상 요소로 그려진다.
    const badge = await exchange.evaluate((element) => getComputedStyle(element, "::after").content);
    expect(badge).toContain("필수");
  });

  test("모션 줄이기 버튼으로도 같은 대체가 적용된다", async ({ page }) => {
    await page.goto("./");
    await page.getByRole("button", { name: "모션 줄이기" }).click();
    await page.getByRole("button", { name: "활동 시작하기" }).click();
    await page.getByRole("button", { name: "0.7", exact: true }).click();
    await page.getByRole("button", { name: "답 확인하기" }).click();
    await page.getByRole("button", { name: "다음 단계로" }).click();
    await page.getByRole("button", { name: "1", exact: true }).click();
    await page.getByRole("button", { name: "답 확인하기" }).click();
    await page.getByRole("button", { name: "다음 단계로" }).click();
    const exchange = page.getByRole("button", { name: "열 개 교환하기" });
    await expect(exchange).toHaveCSS("animation-name", "none");
    const badge = await exchange.evaluate((element) => getComputedStyle(element, "::after").content);
    expect(badge).toContain("필수");
  });
});
