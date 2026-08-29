#!/usr/bin/env node
// scripts/assets/decimal-exchange-counter.svg을 래스터화해 webp로 변환한다.
// 사용: node scripts/build-counter-asset.mjs  (Playwright Chromium과 sharp 필요)
import { chromium } from "playwright";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";
import process from "node:process";

const ROOT = process.cwd();
const svgPath = join(ROOT, "scripts/assets/decimal-exchange-counter.svg");
const outPath = join(ROOT, "src/assets/generated/decimal-exchange-counter.webp");

const svg = await readFile(svgPath, "utf8");
const html = `<!doctype html><html><body style="margin:0">${svg}</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.setContent(html);
  const png = await page.screenshot({ type: "png" });
  const webp = await sharp(png).webp({ quality: 82 }).toBuffer();
  await writeFile(outPath, webp);
  console.log(`생성 완료: ${outPath} (${webp.length} bytes)`);
} finally {
  await browser.close();
}
