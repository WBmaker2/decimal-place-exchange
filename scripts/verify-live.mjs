#!/usr/bin/env node
// 공개 배포 URL에서 실제 학습 흐름을 375px로 완주하고 콘솔 오류 0건을 확인한다.
// 사용: node scripts/verify-live.mjs [base-url]
import { chromium } from "playwright";

const BASE_URL = process.argv[2] ?? "https://wbmaker2.github.io/decimal-place-exchange/";
const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await context.newPage();
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => pageErrors.push(String(error)));
  page.on("requestfailed", (request) => failedRequests.push(`${request.url()} ${request.failure()?.errorText}`));

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  const title = await page.title();
  const favicon = await page.evaluate(() =>
    document.querySelector('link[rel="icon"]')?.getAttribute("href"),
  );

  // 실제 학습 흐름 완주 (375px)
  await page.getByRole("button", { name: "활동 시작하기" }).click();
  const overflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  const steps = [
    async () => {
      await page.getByRole("button", { name: "0.7", exact: true }).click();
      await page.getByRole("button", { name: "답 확인하기" }).click();
    },
    async () => {
      await page.getByRole("button", { name: "1", exact: true }).click();
      await page.getByRole("button", { name: "답 확인하기" }).click();
    },
    async () => {
      const pieces = page
        .getByRole("group", { name: "십분의 일 자리 상자" })
        .getByRole("button", { name: "0.1 조각" });
      for (const piece of await pieces.all()) await piece.click({ force: true });
      await page.getByRole("button", { name: "열 개 교환하기" }).click({ force: true });
    },
    async () => {
      const tray = page.getByRole("group", { name: "조각 궤짝" });
      for (let i = 0; i < 3; i += 1) {
        await tray.getByRole("button", { name: "0.1 조각" }).first().click();
        await page.getByRole("button", { name: "십분의 일 자리(0.1)에 놓기" }).click();
      }
      for (let i = 0; i < 4; i += 1) {
        await tray.getByRole("button", { name: "0.01 조각" }).first().click();
        await page.getByRole("button", { name: "백분의 일 자리(0.01)에 놓기" }).click();
      }
      await page.getByRole("button", { name: "0.34" }).click();
      await page.getByRole("button", { name: "답 확인하기" }).click();
    },
    async () => {
      await page.getByRole("button", { name: "0.7가 더 커요" }).click();
      await page.getByRole("button", { name: /백분의 하나 조각으로 세면 70개와 65개/ }).click();
      await page.getByRole("button", { name: "값 비교 확인" }).click({ force: true });
    },
    async () => {
      await page.getByRole("button", { name: "둘은 같아요" }).click();
      await page.getByRole("button", { name: /마흔 개/ }).click();
      await page.getByRole("button", { name: "값 비교 확인" }).click({ force: true });
    },
    async () => {
      const cards = page.getByRole("group", { name: "값 카드" });
      await cards.getByRole("button", { name: "1.2", exact: true }).click();
      await cards.getByRole("button", { name: "1.20", exact: true }).click();
      await page.getByRole("button", { name: "작은 값부터 순서 정하기" }).click();
      await cards.getByRole("button", { name: "1.02", exact: true }).click();
      await cards.getByRole("button", { name: "1.2", exact: true }).click();
      await cards.getByRole("button", { name: "1.20", exact: true }).click();
      await page.getByRole("button", { name: "답 확인하기" }).click();
    },
  ];

  const overflows = [];
  for (const [index, step] of steps.entries()) {
    await step();
    await page.getByRole("button", { name: index === 6 ? "기록 보기" : "다음 단계로" }).click();
    overflows.push(await overflow());
  }

  await page.getByRole("heading", { name: "교환 기록" }).waitFor({ timeout: 5000 });
  const rows = await page.getByRole("list", { name: "미션별 기록" }).locator(":scope > li").count();

  console.log(`제목: ${title}`);
  console.log(`favicon: ${favicon}`);
  console.log(`기록 행 수: ${rows}`);
  console.log(`단계별 가로 넘침(px): ${overflows.join(", ")}`);
  console.log(`콘솔 오류: ${consoleErrors.length}건 ${JSON.stringify(consoleErrors)}`);
  console.log(`페이지 오류: ${pageErrors.length}건 ${JSON.stringify(pageErrors)}`);
  console.log(`요청 실패: ${failedRequests.length}건 ${JSON.stringify(failedRequests)}`);

  if (consoleErrors.length > 0 || pageErrors.length > 0 || failedRequests.length > 0 || rows !== 6 || overflows.some((v) => v > 0)) {
    console.error("라이브 검증 실패");
    process.exit(1);
  }
  console.log("라이브 검증 통과: 콘솔 오류 0건, 여섯 미션 완주, 375px 가로 넘침 없음");
} finally {
  await browser.close();
}
